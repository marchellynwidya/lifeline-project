import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEntityDto } from './dto/create-entity.dto';
import { UpdateEntityDto } from './dto/update-entity.dto';

@Injectable()
export class EntitiesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateEntityDto) {
    const entity = await this.prisma.entity.create({
      data: {
        userId,
        categoryId: dto.categoryId,
        name: dto.name,
        description: dto.description,
      },
    });

    await this.logActivity(entity.id, 'ENTITY_CREATED', { name: entity.name });

    return entity;
  }

  async findAll(userId: string) {
    return this.prisma.entity.findMany({
      where: { userId, deletedAt: null },
      include: {
        category: true,
        _count: { select: { responsibilities: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const entity = await this.prisma.entity.findUnique({
      where: { id },
      include: {
        category: true,
        responsibilities: {
          where: { deletedAt: null },
          orderBy: { dueDate: 'asc' },
        },
        attachments: { where: { deletedAt: null } },
        notes: { where: { deletedAt: null } },
        tags: { include: { tag: true } },
      },
    });

    if (!entity || entity.deletedAt) {
      throw new NotFoundException('Entity tidak ditemukan');
    }
    this.assertOwnership(entity.userId, userId);

    return entity;
  }

  async update(userId: string, id: string, dto: UpdateEntityDto) {
    const existing = await this.findOne(userId, id);

    const updated = await this.prisma.entity.update({
      where: { id: existing.id },
      data: {
        name: dto.name,
        categoryId: dto.categoryId,
        description: dto.description,
        status: dto.status,
      },
    });

    await this.logActivity(updated.id, 'ENTITY_UPDATED', { changes: dto });

    return updated;
  }

  async softDelete(userId: string, id: string) {
    const existing = await this.findOne(userId, id);

    const deleted = await this.prisma.entity.update({
      where: { id: existing.id },
      data: { deletedAt: new Date() },
    });

    await this.logActivity(deleted.id, 'ENTITY_DELETED', {});

    return { message: 'Entity berhasil dihapus (soft delete)' };
  }

  private assertOwnership(ownerId: string, userId: string) {
    if (ownerId !== userId) {
      throw new ForbiddenException('Anda tidak memiliki akses ke entity ini');
    }
  }

  private async logActivity(entityId: string, action: string, detail: unknown) {
    await this.prisma.activityLog.create({
      data: { entityId, action, detail: detail as any },
    });
  }
}
