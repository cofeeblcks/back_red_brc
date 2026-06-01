import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class HeatmapService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    data: Prisma.CriticalPointUncheckedCreateInput,
    userId?: bigint,
  ) {
    return this.prisma.criticalPoint.create({
      data: {
        ...data,
        reported_by: data.is_anonymous ? null : userId ?? data.reported_by,
      },
      include: { report_type: true, severity_level: true },
    });
  }

  async findAll(filters?: { resolved?: boolean }) {
    const where: Prisma.CriticalPointWhereInput = { deleted_at: null };
    if (filters?.resolved === true) {
      where.resolved_at = { not: null };
    } else if (filters?.resolved === false) {
      where.resolved_at = null;
    }
    return this.prisma.criticalPoint.findMany({
      where,
      include: {
        report_type: true,
        severity_level: true,
        reporter: { select: { first_name: true, last_name: true } },
        resolver: { select: { first_name: true, last_name: true } },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: bigint) {
    const point = await this.prisma.criticalPoint.findUnique({
      where: { id, deleted_at: null },
      include: { report_type: true, severity_level: true },
    });
    if (!point) throw new NotFoundException('Punto crítico no encontrado.');
    return point;
  }

  async resolve(id: bigint, resolverId: bigint) {
    const point = await this.findOne(id);
    if (point.resolved_at) {
      throw new ForbiddenException('Este punto crítico ya fue resuelto.');
    }
    return this.prisma.criticalPoint.update({
      where: { id },
      data: { resolved_by: resolverId, resolved_at: new Date() },
      include: { report_type: true, severity_level: true },
    });
  }
}
