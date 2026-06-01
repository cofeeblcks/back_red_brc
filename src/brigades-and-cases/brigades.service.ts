import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class BrigadesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.BrigadeUncheckedCreateInput) {
    return this.prisma.brigade.create({ data, include: { coordinator: { select: { first_name: true, last_name: true } } } });
  }

  async findAll() {
    return this.prisma.brigade.findMany({
      where: { deleted_at: null },
      include: {
        coordinator: { select: { first_name: true, last_name: true } },
        members: { where: { left_at: null }, include: { user: { select: { first_name: true, last_name: true, email: true } } } },
      },
    });
  }

  async findOne(id: bigint) {
    const brigade = await this.prisma.brigade.findUnique({
      where: { id, deleted_at: null },
      include: { coordinator: { select: { first_name: true, last_name: true } }, members: { include: { user: { select: { first_name: true, last_name: true } } } } },
    });
    if (!brigade) throw new NotFoundException('Brigada no encontrada.');
    return brigade;
  }

  async update(id: bigint, data: Prisma.BrigadeUpdateInput) {
    await this.findOne(id);
    return this.prisma.brigade.update({ where: { id }, data });
  }

  async addMember(brigadeId: bigint, userId: bigint) {
    await this.findOne(brigadeId);
    return this.prisma.brigadeMember.create({
      data: { brigade_id: brigadeId, user_id: userId, joined_at: new Date() },
    });
  }

  async removeMember(brigadeId: bigint, userId: bigint) {
    await this.findOne(brigadeId);
    const member = await this.prisma.brigadeMember.findFirst({
      where: { brigade_id: brigadeId, user_id: userId, left_at: null },
    });
    if (!member) throw new NotFoundException('Miembro no encontrado en la brigada.');
    return this.prisma.brigadeMember.update({ where: { id: member.id }, data: { left_at: new Date() } });
  }
}
