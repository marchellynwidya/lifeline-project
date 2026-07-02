import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class UploadAttachmentDto {
  @ApiProperty({
    required: false,
    description: 'ID entity tujuan (isi salah satu: entityId atau responsibilityId)',
  })
  @IsOptional()
  @IsUUID()
  entityId?: string;

  @ApiProperty({
    required: false,
    description: 'ID responsibility tujuan (isi salah satu: entityId atau responsibilityId)',
  })
  @IsOptional()
  @IsUUID()
  responsibilityId?: string;
}