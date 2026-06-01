import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { DonationsService } from './donations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('donations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DonationsController {
  constructor(private readonly donationsService: DonationsService) {}

  @Get()
  @Roles('ADMIN', 'COORDINADOR')
  findAll() {
    return this.donationsService.findAllDonations();
  }

  @Get('metrics')
  @Roles('ADMIN', 'COORDINADOR')
  getMetrics() {
    return this.donationsService.getImpactMetrics();
  }

  @Post('donors')
  @Roles('ADMIN', 'COORDINADOR', 'CIUDADANO')
  createDonor(@Body() body: any) {
    return this.donationsService.createDonor(body);
  }

  @Post()
  @Roles('ADMIN', 'COORDINADOR')
  create(@Body() body: any) {
    return this.donationsService.createDonation({
      donor_id: BigInt(body.donor_id),
      voucher_type_id: BigInt(body.voucher_type_id),
      quantity: body.quantity,
      total_value: body.total_value,
      notes: body.notes,
      donated_at: body.donated_at ? new Date(body.donated_at) : new Date(),
    });
  }
}
