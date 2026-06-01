import {
  Controller, Get, Post, Patch, Delete, Param, Body, Request, UseGuards,
} from '@nestjs/common';
import { FoundationsService } from './foundations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('foundations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FoundationsController {
  constructor(private readonly foundationsService: FoundationsService) {}

  @Get()
  @Roles('ADMIN', 'COORDINADOR', 'OPERADOR', 'FUNDACION')
  findAll() {
    return this.foundationsService.findAll();
  }

  @Get(':id')
  @Roles('ADMIN', 'COORDINADOR', 'OPERADOR', 'FUNDACION')
  findOne(@Param('id') id: string) {
    return this.foundationsService.findOne(BigInt(id));
  }

  @Post()
  @Roles('ADMIN', 'COORDINADOR')
  create(@Body() body: any, @Request() req: any) {
    return this.foundationsService.create({
      name: body.name,
      address: body.address,
      latitude: body.latitude,
      longitude: body.longitude,
      phone: body.phone,
      email: body.email,
      foundation_status_id: BigInt(body.foundation_status_id),
      registered_by: BigInt(req.user.id),
    });
  }

  @Patch(':id')
  @Roles('ADMIN', 'COORDINADOR')
  update(@Param('id') id: string, @Body() body: any) {
    return this.foundationsService.update(BigInt(id), body);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id') id: string) {
    return this.foundationsService.remove(BigInt(id));
  }

  @Post(':id/voucher-stock')
  @Roles('ADMIN', 'COORDINADOR')
  setStock(@Param('id') id: string, @Body() body: any) {
    return this.foundationsService.setVoucherStock(
      BigInt(id),
      BigInt(body.voucher_type_id),
      body.available_stock,
    );
  }
}
