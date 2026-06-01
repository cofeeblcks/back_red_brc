import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { BrigadesService } from './brigades.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('brigades')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'COORDINADOR', 'OPERADOR')
export class BrigadesController {
  constructor(private readonly brigadesService: BrigadesService) {}

  @Get()
  findAll() {
    return this.brigadesService.findAll();
  }

  @Post()
  @Roles('ADMIN', 'COORDINADOR')
  create(@Body() body: any) {
    return this.brigadesService.create({ ...body, coordinator_id: BigInt(body.coordinator_id) });
  }

  @Patch(':id')
  @Roles('ADMIN', 'COORDINADOR')
  update(@Param('id') id: string, @Body() body: any) {
    const data: any = { ...body };
    if (body.coordinator_id) data.coordinator_id = BigInt(body.coordinator_id);
    return this.brigadesService.update(BigInt(id), data);
  }

  @Post(':id/members')
  @Roles('ADMIN', 'COORDINADOR')
  addMember(@Param('id') id: string, @Body() body: any) {
    return this.brigadesService.addMember(BigInt(id), BigInt(body.user_id));
  }

  @Delete(':id/members/:userId')
  @Roles('ADMIN', 'COORDINADOR')
  removeMember(@Param('id') id: string, @Param('userId') userId: string) {
    return this.brigadesService.removeMember(BigInt(id), BigInt(userId));
  }
}
