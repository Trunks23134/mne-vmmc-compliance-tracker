import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class UpdateComplianceStatusDto {
  @ApiProperty({ enum: ['ON_LEAVE', 'PENDING'] })
  @IsIn(['ON_LEAVE', 'PENDING'])
  status: 'ON_LEAVE' | 'PENDING';
}
