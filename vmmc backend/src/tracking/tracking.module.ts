import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ImmunizationsService } from './immunizations.service';
import { PepLogsService } from './pep-logs.service';
import { PreEmploymentService } from './pre-employment.service';

@Module({
  imports: [AuthModule],
  controllers: [],
  providers: [PreEmploymentService, PepLogsService, ImmunizationsService],
  exports: [PepLogsService, ImmunizationsService],
})
export class TrackingModule {}
