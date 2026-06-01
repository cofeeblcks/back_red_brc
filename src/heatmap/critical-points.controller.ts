import {
  Controller, Get, Post, Patch, Param, Body, Query, Request, UseGuards, UnauthorizedException,
} from '@nestjs/common';
import { HeatmapService } from './heatmap.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('critical-points')
export class CriticalPointsController {
  constructor(private readonly heatmapService: HeatmapService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Query('resolved') resolved?: string) {
    const filters =
      resolved === 'true'
        ? { resolved: true }
        : resolved === 'false'
          ? { resolved: false }
          : undefined;
    return this.heatmapService.findAll(filters);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.heatmapService.findOne(BigInt(id));
  }

  @Post()
  async create(@Body() body: any, @Request() req: any) {
    const isAnonymous = Boolean(body.is_anonymous);
    const data = {
      report_type_id: BigInt(body.report_type_id),
      severity_level_id: BigInt(body.severity_level_id),
      latitude: body.latitude,
      longitude: body.longitude,
      address_description: body.address_description,
      description: body.description,
      is_anonymous: isAnonymous,
    };

    if (!isAnonymous && !req.user?.id) {
      throw new UnauthorizedException('Debe autenticarse o marcar el reporte como anónimo.');
    }

    return this.heatmapService.create(
      data,
      req.user?.id ? BigInt(req.user.id) : undefined,
    );
  }

  @Post('authenticated')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CIUDADANO', 'ADMIN', 'COORDINADOR', 'OPERADOR', 'FUNDACION')
  createAuthenticated(@Body() body: any, @Request() req: any) {
    return this.heatmapService.create(
      {
        report_type_id: BigInt(body.report_type_id),
        severity_level_id: BigInt(body.severity_level_id),
        latitude: body.latitude,
        longitude: body.longitude,
        address_description: body.address_description,
        description: body.description,
        is_anonymous: false,
      },
      BigInt(req.user.id),
    );
  }

  @Patch(':id/resolve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'COORDINADOR', 'OPERADOR')
  resolve(@Param('id') id: string, @Request() req: any) {
    return this.heatmapService.resolve(BigInt(id), BigInt(req.user.id));
  }
}
