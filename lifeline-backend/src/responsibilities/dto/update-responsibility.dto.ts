import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  ResponsibilityPriority,
  ResponsibilityStatus,
} from '@prisma/client';

export class UpdateResponsibilityDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ required: false, enum: ResponsibilityPriority })
  @IsOptional()
  @IsEnum(ResponsibilityPriority)
  priority?: ResponsibilityPriority;

  @ApiProperty({ required: false, enum: ResponsibilityStatus })
  @IsOptional()
  @IsEnum(ResponsibilityStatus)
  status?: ResponsibilityStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  estimatedCost?: number;
}
