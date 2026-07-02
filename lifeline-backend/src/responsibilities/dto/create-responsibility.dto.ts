import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import {
  RecurrenceInterval,
  ResponsibilityPriority,
  ResponsibilityType,
} from '@prisma/client';

export class CreateResponsibilityDto {
  @ApiProperty({ example: 'uuid-entity' })
  @IsUUID()
  entityId!: string;

  @ApiProperty({ example: 'Bayar Pajak Tahunan' })
  @IsString()
  title!: string;

  @ApiProperty({ enum: ResponsibilityType })
  @IsEnum(ResponsibilityType)
  type!: ResponsibilityType;

  @ApiProperty({ enum: ResponsibilityPriority, required: false })
  @IsOptional()
  @IsEnum(ResponsibilityPriority)
  priority?: ResponsibilityPriority;

  @ApiProperty({ example: '2026-08-01T00:00:00.000Z' })
  @IsDateString()
  dueDate!: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @ApiProperty({ enum: RecurrenceInterval, required: false })
  @IsOptional()
  @IsEnum(RecurrenceInterval)
  recurrenceInterval?: RecurrenceInterval;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  recurrenceCustomDays?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  estimatedCost?: number;
}
