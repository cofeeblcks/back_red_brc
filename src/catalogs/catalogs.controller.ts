import {
  Controller, Get, Post, Patch,
  Param, Body, UseGuards, NotFoundException,
} from '@nestjs/common';
import { CatalogsService } from './catalogs.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('catalogs')
@UseGuards(JwtAuthGuard)
export class CatalogsController {
  constructor(private readonly catalogsService: CatalogsService) {}

  @Get(':catalogName')
  async findAll(@Param('catalogName') catalogName: string) {
    const result = await this.catalogsService.findAll(catalogName);
    if (result === null) {
      throw new NotFoundException(`Catálogo '${catalogName}' no encontrado.`);
    }
    return result;
  }

  @Post(':catalogName')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  async create(@Param('catalogName') catalogName: string, @Body() body: any) {
    const result = await this.catalogsService.create(catalogName, body);
    if (result === null) {
      throw new NotFoundException(`Catálogo '${catalogName}' no encontrado.`);
    }
    return result;
  }

  @Patch(':catalogName/:id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  async update(
    @Param('catalogName') catalogName: string,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    const result = await this.catalogsService.update(catalogName, id, body);
    if (result === null) {
      throw new NotFoundException(`Catálogo '${catalogName}' no encontrado.`);
    }
    return result;
  }
}
