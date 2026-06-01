import { Module } from '@nestjs/common';
import { BrigadesController } from './brigades.controller';
import { CasesController } from './cases.controller';
import { BrigadesService } from './brigades.service';
import { CasesService } from './cases.service';

@Module({
  controllers: [BrigadesController, CasesController],
  providers: [BrigadesService, CasesService],
  exports: [BrigadesService, CasesService],
})
export class BrigadesAndCasesModule {}
