import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class VouchersService {
  constructor(private readonly prisma: PrismaService) {}

  private async generateVoucherCode(): Promise<string> {
    const last = await this.prisma.voucher.findFirst({
      orderBy: { id: 'desc' },
      select: { code: true },
    });
    let nextNumber = 1;
    if (last?.code) {
      const match = last.code.match(/BRC-(\d+)/);
      if (match) nextNumber = parseInt(match[1], 10) + 1;
    }
    return `BRC-${String(nextNumber).padStart(4, '0')}`;
  }

  async issue(data: {
    voucher_type_id: bigint;
    street_inhabitant_id: bigint;
    foundation_id: bigint;
    issued_by: bigint;
    expires_at: Date;
  }) {
    const stock = await this.prisma.foundationVoucherType.findFirst({
      where: {
        foundation_id: data.foundation_id,
        voucher_type_id: data.voucher_type_id,
      },
    });
    if (!stock || stock.available_stock < 1) {
      throw new BadRequestException('Stock insuficiente en la fundación para este tipo de bono.');
    }

    const activeStatus = await this.prisma.voucherStatus.findFirst({
      where: { name: 'Activo' },
    });
    if (!activeStatus) {
      throw new BadRequestException('Estado de bono "Activo" no configurado en catálogos.');
    }

    const code = await this.generateVoucherCode();

    const [voucher] = await this.prisma.$transaction([
      this.prisma.voucher.create({
        data: {
          code,
          voucher_type_id: data.voucher_type_id,
          street_inhabitant_id: data.street_inhabitant_id,
          foundation_id: data.foundation_id,
          issued_by: data.issued_by,
          voucher_status_id: activeStatus.id,
          expires_at: data.expires_at,
        },
        include: {
          voucher_type: true,
          street_inhabitant: { select: { code: true, first_name: true } },
          foundation: { select: { name: true } },
        },
      }),
      this.prisma.foundationVoucherType.update({
        where: { id: stock.id },
        data: { available_stock: { decrement: 1 } },
      }),
    ]);

    return voucher;
  }

  async findAll(filters?: { foundation_id?: bigint; status_id?: bigint }) {
    const where: Prisma.VoucherWhereInput = { deleted_at: null };
    if (filters?.foundation_id) where.foundation_id = filters.foundation_id;
    if (filters?.status_id) where.voucher_status_id = filters.status_id;
    return this.prisma.voucher.findMany({
      where,
      include: {
        voucher_type: true,
        voucher_status: true,
        street_inhabitant: { select: { code: true, first_name: true } },
        foundation: { select: { name: true } },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findByCode(code: string) {
    const voucher = await this.prisma.voucher.findUnique({
      where: { code, deleted_at: null },
      include: {
        voucher_type: true,
        voucher_status: true,
        street_inhabitant: true,
        foundation: true,
      },
    });
    if (!voucher) throw new NotFoundException('Bono no encontrado.');
    return voucher;
  }

  async redeem(code: string, redeemedBy: bigint) {
    const voucher = await this.findByCode(code);
    const redeemedStatus = await this.prisma.voucherStatus.findFirst({
      where: { name: 'Redimido' },
    });
    if (!redeemedStatus) {
      throw new BadRequestException('Estado de bono "Redimido" no configurado.');
    }
    const statusName = voucher.voucher_status?.name;
    if (statusName === 'Redimido') {
      throw new ConflictException('Este bono ya fue redimido.');
    }
    if (statusName === 'Vencido' || voucher.expires_at < new Date()) {
      throw new BadRequestException('Este bono está vencido.');
    }

    return this.prisma.voucher.update({
      where: { id: voucher.id },
      data: {
        voucher_status_id: redeemedStatus.id,
        redeemed_by: redeemedBy,
        redeemed_at: new Date(),
      },
      include: { voucher_type: true, voucher_status: true, foundation: true },
    });
  }
}
