import { Module } from '@nestjs/common';
import { FoundationsController } from './foundations.controller';
import { VouchersController } from './vouchers.controller';
import { DonationsController } from './donations.controller';
import { FoundationsService } from './foundations.service';
import { VouchersService } from './vouchers.service';
import { DonationsService } from './donations.service';

@Module({
  controllers: [FoundationsController, VouchersController, DonationsController],
  providers: [FoundationsService, VouchersService, DonationsService],
  exports: [FoundationsService, VouchersService, DonationsService],
})
export class FoundationsAndDonationsModule {}
