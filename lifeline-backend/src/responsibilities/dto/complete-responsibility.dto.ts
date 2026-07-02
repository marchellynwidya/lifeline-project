import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CompleteResponsibilityDto {
  @ApiProperty({ required: false, description: 'Biaya aktual yang dikeluarkan' })
  @IsOptional()
  @IsNumber()
  actualCost?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  note?: string;
}
