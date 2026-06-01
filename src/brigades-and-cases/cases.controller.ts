import { Controller, Get, Post, Patch, Param, Body, Query, Request, UseGuards } from '@nestjs/common';
import { CasesService } from './cases.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'COORDINADOR', 'OPERADOR')
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  @Get('cases')
  findAll(
    @Query('case_status_id') caseStatusId?: string,
    @Query('assigned_to') assignedTo?: string,
  ) {
    return this.casesService.findAll({
      case_status_id: caseStatusId ? BigInt(caseStatusId) : undefined,
      assigned_to: assignedTo ? BigInt(assignedTo) : undefined,
    });
  }

  @Post('cases')
  @Roles('ADMIN', 'COORDINADOR')
  create(@Body() body: any, @Request() req: any) {
    return this.casesService.create({
      street_inhabitant_id: BigInt(body.street_inhabitant_id),
      case_status_id: BigInt(body.case_status_id),
      assigned_to: body.assigned_to ? BigInt(body.assigned_to) : undefined,
      brigade_id: body.brigade_id ? BigInt(body.brigade_id) : undefined,
      notes: body.notes,
      opened_at: new Date(),
    });
  }

  @Patch('cases/:id')
  update(@Param('id') id: string, @Body() body: any) {
    const data: any = { ...body };
    if (body.case_status_id) data.case_status_id = { connect: { id: BigInt(body.case_status_id) } };
    if (body.assigned_to) data.assignee = { connect: { id: BigInt(body.assigned_to) } };
    if (body.closed_at) data.closed_at = new Date(body.closed_at);
    return this.casesService.update(BigInt(id), data);
  }

  @Get('cases/:id/followups')
  getFollowups(@Param('id') id: string) {
    return this.casesService.getFollowups(BigInt(id));
  }

  @Post('cases/:id/followups')
  createFollowup(@Param('id') id: string, @Body() body: any, @Request() req: any) {
    return this.casesService.createFollowup(BigInt(id), {
      case_id: BigInt(id),
      user_id: BigInt(req.user.id),
      followup_type_id: BigInt(body.followup_type_id),
      description: body.description,
      scheduled_at: body.scheduled_at ? new Date(body.scheduled_at) : undefined,
    });
  }

  @Patch('cases/followups/:followupId')
  completeFollowup(@Param('followupId') followupId: string, @Body() body: any) {
    return this.casesService.completeFollowup(BigInt(followupId), body.description);
  }
}
