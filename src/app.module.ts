import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CatalogsModule } from './catalogs/catalogs.module';
import { StreetInhabitantsModule } from './street-inhabitants/street-inhabitants.module';
import { BrigadesAndCasesModule } from './brigades-and-cases/brigades-and-cases.module';
import { HeatmapModule } from './heatmap/heatmap.module';
import { FoundationsAndDonationsModule } from './foundations-and-donations/foundations-and-donations.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    CatalogsModule,
    StreetInhabitantsModule,
    BrigadesAndCasesModule,
    HeatmapModule,
    FoundationsAndDonationsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
