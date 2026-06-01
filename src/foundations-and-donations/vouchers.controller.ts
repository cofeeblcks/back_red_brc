import {
  Controller, Get, Post, Param, Body, Query, Request, UseGuards,
} from '@nestjs/common';
import { VouchersService } from './vouchers.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('vouchers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VouchersController {
  constructor(private readonly vouchersService: VouchersService) {}

  @Get()
  @Roles('ADMIN', 'COORDINADOR', 'OPERADOR', 'FUNDACION')
  findAll(
    @Query('foundation_id') foundationId?: string,
    @Query('status_id') statusId?: string,
  ) {
    return this.vouchersService.findAll({
      foundation_id: foundationId ? BigInt(foundationId) : undefined,
      status_id: statusId ? BigInt(statusId) : undefined,
    });
  }

  @Get('code/:code')
  @Roles('ADMIN', 'COORDINADOR', 'OPERADOR', 'FUNDACION')
  findByCode(@Param('code') code: string) {
    return this.vouchersService.findByCode(code);
  }

  @Post()
  @Roles('ADMIN', 'COORDINADOR')
  issue(@Body() body: any, @Request() req: any) {
    return this.vouchersService.issue({
      voucher_type_id: BigInt(body.voucher_type_id),
      street_inhabitant_id: BigInt(body.street_inhabitant_id),
      foundation_id: BigInt(body.foundation_id),
      issued_by: BigInt(req.user.id),
      expires_at: new Date(body.expires_at),
    });
  }

  @Post('code/:code/redeem')
  @Roles('ADMIN', 'COORDINADOR', 'FUNDACION')
  redeem(@Param('code') code: string, @Request() req: any) {
    return this.vouchersService.redeem(code, BigInt(req.user.id));
  }
}
