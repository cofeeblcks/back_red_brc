import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, Query, UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles('ADMIN', 'COORDINADOR')
  findAll(@Query('role_id') roleId?: string) {
    return this.usersService.findAll(roleId ? BigInt(roleId) : undefined);
  }

  @Get(':id')
  @Roles('ADMIN', 'COORDINADOR')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(BigInt(id));
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() body: any) {
    return this.usersService.create({
      ...body,
      role_id: BigInt(body.role_id),
    });
  }

  @Patch(':id')
  @Roles('ADMIN')
  update(@Param('id') id: string, @Body() body: any) {
    const data: any = { ...body };
    if (body.role_id) data.role_id = BigInt(body.role_id);
    return this.usersService.update(BigInt(id), data);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id') id: string) {
    return this.usersService.remove(BigInt(id));
  }
}
