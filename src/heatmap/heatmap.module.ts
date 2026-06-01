import { Module } from '@nestjs/common';
import { HeatmapService } from './heatmap.service';
import { CriticalPointsController } from './critical-points.controller';

@Module({
  controllers: [CriticalPointsController],
  providers: [HeatmapService],
  exports: [HeatmapService],
})
export class HeatmapModule {}
