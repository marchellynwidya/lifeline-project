import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
interface UploadedFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { UploadAttachmentDto } from './dto/upload-attachment.dto';

@Injectable()
export class AttachmentsService {
  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
  ) {}

  private async assertOwnership(userId: string, dto: UploadAttachmentDto) {
    if (!dto.entityId && !dto.responsibilityId) {
      throw new BadRequestException(
        'Attachment harus terhubung ke entityId atau responsibilityId',
      );
    }

    if (dto.entityId) {
      const entity = await this.prisma.entity.findUnique({
        where: { id: dto.entityId },
      });
      if (!entity || entity.deletedAt) {
        throw new NotFoundException('Entity tidak ditemukan');
      }
      if (entity.userId !== userId) {
        throw new ForbiddenException('Anda tidak memiliki akses ke entity ini');
      }
    }

    if (dto.responsibilityId) {
      const responsibility = await this.prisma.responsibility.findUnique({
        where: { id: dto.responsibilityId },
        include: { entity: true },
      });
      if (!responsibility || responsibility.deletedAt) {
        throw new NotFoundException('Responsibility tidak ditemukan');
      }
      if (responsibility.entity.userId !== userId) {
        throw new ForbiddenException(
          'Anda tidak memiliki akses ke responsibility ini',
        );
      }
    }
  }

  async upload(
    userId: string,
    dto: UploadAttachmentDto,
  file: UploadedFile,
  ) {
    if (!file) {
      throw new BadRequestException('File wajib diunggah');
    }

    await this.assertOwnership(userId, dto);

    const existingCount = await this.prisma.attachment.count({
      where: {
        entityId: dto.entityId ?? undefined,
        responsibilityId: dto.responsibilityId ?? undefined,
        fileName: file.originalname,
        deletedAt: null,
      },
    });

    const storagePath = await this.storage.save(file.buffer, file.originalname);

    const attachment = await this.prisma.attachment.create({
      data: {
        entityId: dto.entityId,
        responsibilityId: dto.responsibilityId,
        fileName: file.originalname,
        fileType: file.mimetype,
        fileSize: file.size,
        storagePath,
        version: existingCount + 1,
      },
    });

    if (dto.entityId) {
      await this.prisma.activityLog.create({
        data: {
          entityId: dto.entityId,
          action: 'ATTACHMENT_UPLOADED',
          detail: { fileName: file.originalname, attachmentId: attachment.id },
        },
      });
    }

    return attachment;
  }

  private async getOwnedAttachment(userId: string, id: string) {
    const attachment = await this.prisma.attachment.findUnique({
      where: { id },
      include: { entity: true, responsibility: { include: { entity: true } } },
    });

    if (!attachment || attachment.deletedAt) {
      throw new NotFoundException('Attachment tidak ditemukan');
    }

    const ownerId =
      attachment.entity?.userId ?? attachment.responsibility?.entity.userId;

    if (ownerId !== userId) {
      throw new ForbiddenException('Anda tidak memiliki akses ke attachment ini');
    }

    return attachment;
  }

  async findOne(userId: string, id: string) {
    return this.getOwnedAttachment(userId, id);
  }

  async getFileForDownload(userId: string, id: string) {
    const attachment = await this.getOwnedAttachment(userId, id);
    const absolutePath = this.storage.getAbsolutePath(attachment.storagePath);
    return { attachment, absolutePath };
  }

  async softDelete(userId: string, id: string) {
    const attachment = await this.getOwnedAttachment(userId, id);

    await this.prisma.attachment.update({
      where: { id: attachment.id },
      data: { deletedAt: new Date() },
    });

    return { message: 'Attachment berhasil dihapus (soft delete)' };
  }
}