import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// Map of valid catalog names to their Prisma model methods
const CATALOG_MAP: Record<string, string> = {
  'document-types': 'documentType',
  genders: 'gender',
  'health-statuses': 'healthStatus',
  'case-statuses': 'caseStatus',
  'followup-types': 'followupType',
  'report-types': 'reportType',
  'severity-levels': 'severityLevel',
  'foundation-statuses': 'foundationStatus',
  'voucher-statuses': 'voucherStatus',
  roles: 'role',
};

@Injectable()
export class CatalogsService {
  constructor(private readonly prisma: PrismaService) {}

  getModelName(catalogName: string): string | undefined {
    return CATALOG_MAP[catalogName];
  }

  async findAll(catalogName: string) {
    const model = this.getModelName(catalogName);
    if (!model) return null;
    return (this.prisma as any)[model].findMany({ orderBy: { id: 'asc' } });
  }

  async create(catalogName: string, data: Record<string, any>) {
    const model = this.getModelName(catalogName);
    if (!model) return null;
    return (this.prisma as any)[model].create({ data });
  }

  async update(catalogName: string, id: string, data: Record<string, any>) {
    const model = this.getModelName(catalogName);
    if (!model) return null;
    return (this.prisma as any)[model].update({
      where: { id: BigInt(id) },
      data,
    });
  }
}
