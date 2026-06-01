import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class DonationsService {
  constructor(private readonly prisma: PrismaService) {}

  async createDonor(data: Prisma.DonorUncheckedCreateInput) {
    return this.prisma.donor.create({ data });
  }

  async createDonation(data: Prisma.DonationUncheckedCreateInput) {
    return this.prisma.donation.create({
      data,
      include: { donor: true, voucher_type: true },
    });
  }

  async findAllDonations() {
    return this.prisma.donation.findMany({
      where: { deleted_at: null },
      include: { donor: true, voucher_type: true },
      orderBy: { donated_at: 'desc' },
    });
  }

  async getImpactMetrics() {
    const [donations, vouchersIssued, vouchersRedeemed] = await Promise.all([
      this.prisma.donation.aggregate({
        where: { deleted_at: null },
        _sum: { total_value: true, quantity: true },
        _count: true,
      }),
      this.prisma.voucher.count({ where: { deleted_at: null } }),
      this.prisma.voucher.count({
        where: {
          deleted_at: null,
          redeemed_at: { not: null },
        },
      }),
    ]);

    return {
      total_donations: donations._count,
      total_quantity: donations._sum.quantity ?? 0,
      total_value: donations._sum.total_value ?? 0,
      vouchers_issued: vouchersIssued,
      vouchers_redeemed: vouchersRedeemed,
      redemption_rate:
        vouchersIssued > 0
          ? Number(((vouchersRedeemed / vouchersIssued) * 100).toFixed(2))
          : 0,
    };
  }
}
