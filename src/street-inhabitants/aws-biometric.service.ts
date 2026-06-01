import {
  Injectable,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import {
  S3Client,
  PutObjectCommand,
} from '@aws-sdk/client-s3';
import {
  RekognitionClient,
  IndexFacesCommand,
  SearchFacesByImageCommand,
} from '@aws-sdk/client-rekognition';
import { PrismaService } from '../prisma/prisma.service';

const DUPLICATE_THRESHOLD = Number(process.env.AWS_REKOGNITION_MATCH_THRESHOLD ?? 85);

@Injectable()
export class AwsBiometricService {
  private readonly logger = new Logger(AwsBiometricService.name);
  private readonly s3: S3Client | null;
  private readonly rekognition: RekognitionClient | null;
  private readonly bucket: string;
  private readonly collectionId: string;
  private readonly enabled: boolean;

  constructor(private readonly prisma: PrismaService) {
    this.enabled = process.env.AWS_ENABLED === 'true';
    this.bucket =
      process.env.AWS_S3_BUCKET ??
      process.env.AWS_S3_BUCKET_NAME ??
      'brc-street-inhabitants';
    this.collectionId = process.env.AWS_REKOGNITION_COLLECTION_ID ?? 'brc-faces';

    if (this.enabled) {
      const region = process.env.AWS_REGION ?? 'us-east-1';
      this.s3 = new S3Client({ region });
      this.rekognition = new RekognitionClient({ region });
    } else {
      this.s3 = null;
      this.rekognition = null;
    }
  }

  async processPhoto(
    inhabitantId: bigint,
    file: Express.Multer.File,
  ): Promise<{ photoUrl: string; biometricRef: string | null; confidence: number | null }> {
    if (!file?.buffer?.length) {
      throw new BadRequestException('Archivo de imagen inválido.');
    }

    const key = `inhabitants/${inhabitantId}/${Date.now()}-${file.originalname}`;

    if (!this.enabled) {
      this.logger.warn('AWS deshabilitado (AWS_ENABLED!=true). Foto no subida a S3.');
      return {
        photoUrl: `local://${key}`,
        biometricRef: `local-face-${inhabitantId}`,
        confidence: null,
      };
    }

    await this.s3!.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    const photoUrl = `https://${this.bucket}.s3.amazonaws.com/${key}`;

    const duplicate = await this.searchDuplicateFace(file.buffer);
    if (duplicate) {
      throw new ConflictException(
        `Posible duplicado detectado (similitud ${duplicate.confidence}%). Revise registros existentes.`,
      );
    }

    const indexResult = await this.rekognition!.send(
      new IndexFacesCommand({
        CollectionId: this.collectionId,
        Image: { Bytes: file.buffer },
        ExternalImageId: inhabitantId.toString(),
        MaxFaces: 1,
      }),
    );

    const faceRecord = indexResult.FaceRecords?.[0];
    const faceId = faceRecord?.Face?.FaceId ?? null;
    const confidence = faceRecord?.Face?.Confidence ?? null;

    return { photoUrl, biometricRef: faceId, confidence };
  }

  private async searchDuplicateFace(
    imageBytes: Buffer,
  ): Promise<{ confidence: number } | null> {
    const existingWithFaces = await this.prisma.streetInhabitant.count({
      where: { biometric_ref: { not: null }, deleted_at: null },
    });

    if (existingWithFaces === 0) return null;

    const result = await this.rekognition!.send(
      new SearchFacesByImageCommand({
        CollectionId: this.collectionId,
        Image: { Bytes: imageBytes },
        MaxFaces: 1,
        FaceMatchThreshold: DUPLICATE_THRESHOLD,
      }),
    );

    const match = result.FaceMatches?.[0];
    if (!match?.Similarity || match.Similarity < DUPLICATE_THRESHOLD) {
      return null;
    }

    return { confidence: Math.round(match.Similarity * 100) / 100 };
  }
}
