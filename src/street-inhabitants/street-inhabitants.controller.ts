import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, Query, Request, UseGuards, UploadedFile, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StreetInhabitantsService } from './street-inhabitants.service';
import { AwsBiometricService } from './aws-biometric.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('street-inhabitants')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'COORDINADOR', 'OPERADOR')
export class StreetInhabitantsController {
  constructor(
    private readonly service: StreetInhabitantsService,
    private readonly awsBiometric: AwsBiometricService,
  ) {}

  // ── Main CRUD ─────────────────────────────────────────────────────────────
  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('gender_id') genderId?: string,
  ) {
    return this.service.findAll({
      search,
      gender_id: genderId ? BigInt(genderId) : undefined,
    });
  }

  @Post()
  create(@Body() body: any, @Request() req: any) {
    const data: any = {
      first_name: body.first_name,
      last_name: body.last_name,
      document_number: body.document_number,
      estimated_age: body.estimated_age,
      registered_by: BigInt(req.user.id),
    };
    if (body.document_type_id) data.document_type_id = BigInt(body.document_type_id);
    if (body.gender_id) data.gender_id = BigInt(body.gender_id);
    return this.service.create(data);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(BigInt(id));
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(BigInt(id), body);
  }

  @Delete(':id')
  @Roles('ADMIN', 'COORDINADOR')
  remove(@Param('id') id: string) {
    return this.service.remove(BigInt(id));
  }

  // ── Health Records ────────────────────────────────────────────────────────
  @Get(':id/health-records')
  getHealthRecords(@Param('id') id: string) {
    return this.service.getHealthRecords(BigInt(id));
  }

  @Post(':id/health-records')
  createHealthRecord(
    @Param('id') id: string,
    @Body() body: any,
    @Request() req: any,
  ) {
    return this.service.createHealthRecord(BigInt(id), {
      ...body,
      street_inhabitant_id: BigInt(id),
      health_status_id: BigInt(body.health_status_id),
      recorded_by: BigInt(req.user.id),
      recorded_at: body.recorded_at ? new Date(body.recorded_at) : new Date(),
    });
  }

  // ── Family Contacts ───────────────────────────────────────────────────────
  @Get(':id/family-contacts')
  getFamilyContacts(@Param('id') id: string) {
    return this.service.getFamilyContacts(BigInt(id));
  }

  @Post(':id/family-contacts')
  createFamilyContact(@Param('id') id: string, @Body() body: any) {
    return this.service.createFamilyContact(BigInt(id), {
      ...body,
      street_inhabitant_id: BigInt(id),
    });
  }

  @Post(':id/photo')
  @UseInterceptors(FileInterceptor('photo'))
  async uploadPhoto(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const inhabitantId = BigInt(id);
    await this.service.findOne(inhabitantId);
    const { photoUrl, biometricRef, confidence } =
      await this.awsBiometric.processPhoto(inhabitantId, file);
    return this.service.updateBiometricData(
      inhabitantId,
      photoUrl,
      biometricRef,
      confidence,
    );
  }
}
