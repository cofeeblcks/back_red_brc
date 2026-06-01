import { Module } from '@nestjs/common';
import { StreetInhabitantsService } from './street-inhabitants.service';
import { StreetInhabitantsController } from './street-inhabitants.controller';
import { AwsBiometricService } from './aws-biometric.service';

@Module({
  controllers: [StreetInhabitantsController],
  providers: [StreetInhabitantsService, AwsBiometricService],
  exports: [StreetInhabitantsService],
})
export class StreetInhabitantsModule {}
