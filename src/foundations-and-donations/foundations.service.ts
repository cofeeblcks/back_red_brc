import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class FoundationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.FoundationUncheckedCreateInput) {
    return this.prisma.foundation.create({
      data,
      include: { foundation_status: true },
    });
  }

  async findAll() {
    return this.prisma.foundation.findMany({
      where: { deleted_at: null },
      include: {
        foundation_status: true,
        accepted_vouchers: { include: { voucher_type: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: bigint) {
    const foundation = await this.prisma.foundation.findUnique({
      where: { id, deleted_at: null },
      include: {
        foundation_status: true,
        accepted_vouchers: { include: { voucher_type: true } },
      },
    });
    if (!foundation) throw new NotFoundException('Fundación no encontrada.');
    return foundation;
  }

  async update(id: bigint, data: Prisma.FoundationUpdateInput) {
    await this.findOne(id);
    return this.prisma.foundation.update({ where: { id }, data });
  }

  async remove(id: bigint) {
    await this.findOne(id);
    await this.prisma.foundation.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
    return { message: 'Fundación eliminada correctamente.' };
  }

  async setVoucherStock(
    foundationId: bigint,
    voucherTypeId: bigint,
    availableStock: number,
  ) {
    await this.findOne(foundationId);
    const existing = await this.prisma.foundationVoucherType.findFirst({
      where: { foundation_id: foundationId, voucher_type_id: voucherTypeId },
    });
    if (existing) {
      return this.prisma.foundationVoucherType.update({
        where: { id: existing.id },
        data: { available_stock: availableStock },
      });
    }
    return this.prisma.foundationVoucherType.create({
      data: {
        foundation_id: foundationId,
        voucher_type_id: voucherTypeId,
        available_stock: availableStock,
      },
    });
  }
}
