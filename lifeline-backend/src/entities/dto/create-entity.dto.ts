import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateEntityDto {
  @ApiProperty({ example: 'Motor Honda Vario 2022' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'uuid-kategori-motorcycle' })
  @IsUUID()
  categoryId!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
