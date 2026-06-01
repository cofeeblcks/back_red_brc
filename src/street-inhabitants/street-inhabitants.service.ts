import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class StreetInhabitantsService {
  constructor(private readonly prisma: PrismaService) {}

  // ── Generates sequential BRC-XXXXX code ──────────────────────────────────
  private async generateBrcCode(): Promise<string> {
    const last = await this.prisma.streetInhabitant.findFirst({
      orderBy: { id: 'desc' },
      select: { code: true },
    });

    let nextNumber = 1;
    if (last?.code) {
      const match = last.code.match(/BRC-(\d+)/);
      if (match) nextNumber = parseInt(match[1], 10) + 1;
    }

    return `BRC-${String(nextNumber).padStart(5, '0')}`;
  }

  // ── CRUD Street Inhabitants ───────────────────────────────────────────────
  async create(data: Omit<Prisma.StreetInhabitantUncheckedCreateInput, 'code'>) {
    const code = await this.generateBrcCode();
    return this.prisma.streetInhabitant.create({
      data: { ...data, code },
      include: { document_type: true, gender: true, registrar: { select: { first_name: true, last_name: true } } },
    });
  }

  async findAll(filters?: { gender_id?: bigint; search?: string }) {
    const where: Prisma.StreetInhabitantWhereInput = { deleted_at: null };

    if (filters?.gender_id) where.gender_id = filters.gender_id;
    if (filters?.search) {
      where.OR = [
        { first_name: { contains: filters.search } },
        { last_name: { contains: filters.search } },
        { code: { contains: filters.search } },
      ];
    }

    return this.prisma.streetInhabitant.findMany({
      where,
      include: {
        document_type: true,
        gender: true,
        health_records: { orderBy: { recorded_at: 'desc' }, take: 1, include: { health_status: true } },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: bigint) {
    const inhabitant = await this.prisma.streetInhabitant.findUnique({
      where: { id, deleted_at: null },
      include: {
        document_type: true,
        gender: true,
        health_records: { orderBy: { recorded_at: 'desc' }, include: { health_status: true } },
        family_contacts: { where: { deleted_at: null } },
        registrar: { select: { first_name: true, last_name: true } },
      },
    });
    if (!inhabitant) throw new NotFoundException('Habitante de calle no encontrado.');
    return inhabitant;
  }

  async update(id: bigint, data: Prisma.StreetInhabitantUpdateInput) {
    const existing = await this.prisma.streetInhabitant.findUnique({ where: { id, deleted_at: null } });
    if (!existing) throw new NotFoundException('Habitante de calle no encontrado.');
    return this.prisma.streetInhabitant.update({ where: { id }, data });
  }

  async remove(id: bigint) {
    const existing = await this.prisma.streetInhabitant.findUnique({ where: { id, deleted_at: null } });
    if (!existing) throw new NotFoundException('Habitante de calle no encontrado.');
    await this.prisma.streetInhabitant.update({ where: { id }, data: { deleted_at: new Date() } });
    return { message: 'Habitante eliminado correctamente.' };
  }

  // ── Health Records ────────────────────────────────────────────────────────
  async getHealthRecords(inhabitantId: bigint) {
    await this.findOne(inhabitantId); // ensure exists
    return this.prisma.healthRecord.findMany({
      where: { street_inhabitant_id: inhabitantId, deleted_at: null },
      include: { health_status: true, recorder: { select: { first_name: true, last_name: true } } },
      orderBy: { recorded_at: 'desc' },
    });
  }

  async createHealthRecord(inhabitantId: bigint, data: Prisma.HealthRecordUncheckedCreateInput) {
    await this.findOne(inhabitantId); // ensure exists
    return this.prisma.healthRecord.create({
      data: { ...data, street_inhabitant_id: inhabitantId },
      include: { health_status: true },
    });
  }

  // ── Family Contacts ───────────────────────────────────────────────────────
  async getFamilyContacts(inhabitantId: bigint) {
    await this.findOne(inhabitantId);
    return this.prisma.familyContact.findMany({
      where: { street_inhabitant_id: inhabitantId, deleted_at: null },
      orderBy: { is_primary: 'desc' },
    });
  }

  async createFamilyContact(inhabitantId: bigint, data: Prisma.FamilyContactUncheckedCreateInput) {
    await this.findOne(inhabitantId);
    return this.prisma.familyContact.create({
      data: { ...data, street_inhabitant_id: inhabitantId },
    });
  }

  // ── Update biometric data (called by controller after AWS Rekognition) ────
  async updateBiometricData(id: bigint, photoUrl: string, biometricRef: string | null, confidence: number | null) {
    return this.prisma.streetInhabitant.update({
      where: { id },
      data: {
        photo_url: photoUrl,
        biometric_ref: biometricRef,
        biometric_confidence: confidence !== null ? confidence : undefined,
      },
    });
  }
}
