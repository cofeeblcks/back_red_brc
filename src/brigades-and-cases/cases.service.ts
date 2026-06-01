import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class CasesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.CaseUncheckedCreateInput) {
    return this.prisma.case.create({
      data: { ...data, opened_at: data.opened_at ?? new Date() },
      include: { case_status: true, street_inhabitant: true },
    });
  }

  async findAll(filters?: { case_status_id?: bigint; assigned_to?: bigint }) {
    const where: Prisma.CaseWhereInput = { deleted_at: null };
    if (filters?.case_status_id) where.case_status_id = filters.case_status_id;
    if (filters?.assigned_to) where.assigned_to = filters.assigned_to;
    return this.prisma.case.findMany({
      where,
      include: { case_status: true, street_inhabitant: { select: { code: true, first_name: true, last_name: true } }, assignee: { select: { first_name: true, last_name: true } } },
      orderBy: { opened_at: 'desc' },
    });
  }

  async findOne(id: bigint) {
    const c = await this.prisma.case.findUnique({
      where: { id, deleted_at: null },
      include: { case_status: true, street_inhabitant: true, assignee: { select: { first_name: true, last_name: true } }, brigade: true },
    });
    if (!c) throw new NotFoundException('Caso no encontrado.');
    return c;
  }

  async update(id: bigint, data: Prisma.CaseUpdateInput) {
    await this.findOne(id);
    return this.prisma.case.update({ where: { id }, data });
  }

  // Followups
  async getFollowups(caseId: bigint) {
    await this.findOne(caseId);
    return this.prisma.caseFollowup.findMany({
      where: { case_id: caseId, deleted_at: null },
      include: { followup_type: true, user: { select: { first_name: true, last_name: true } } },
      orderBy: { scheduled_at: 'asc' },
    });
  }

  async createFollowup(caseId: bigint, data: Prisma.CaseFollowupUncheckedCreateInput) {
    await this.findOne(caseId);
    return this.prisma.caseFollowup.create({
      data: { ...data, case_id: caseId },
      include: { followup_type: true },
    });
  }

  async completeFollowup(followupId: bigint, notes?: string) {
    return this.prisma.caseFollowup.update({
      where: { id: followupId },
      data: { completed_at: new Date(), description: notes },
    });
  }
}
