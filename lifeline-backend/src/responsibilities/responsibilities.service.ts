import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ResponsibilityStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResponsibilityDto } from './dto/create-responsibility.dto';
import { UpdateResponsibilityDto } from './dto/update-responsibility.dto';
import { CompleteResponsibilityDto } from './dto/complete-responsibility.dto';
import { calculateNextDueDate } from './recurrence.util';

@Injectable()
export class ResponsibilitiesService {
  constructor(private prisma: PrismaService) {}

  private async assertEntityOwnership(userId: string, entityId: string) {
    const entity = await this.prisma.entity.findUnique({
      where: { id: entityId },
    });
    if (!entity || entity.deletedAt) {
      throw new NotFoundException('Entity tidak ditemukan');
    }
    if (entity.userId !== userId) {
      throw new ForbiddenException('Anda tidak memiliki akses ke entity ini');
    }
    return entity;
  }

  private async getOwnedResponsibility(userId: string, id: string) {
    const responsibility = await this.prisma.responsibility.findUnique({
      where: { id },
      include: { entity: true },
    });
    if (!responsibility || responsibility.deletedAt) {
      throw new NotFoundException('Responsibility tidak ditemukan');
    }
    if (responsibility.entity.userId !== userId) {
      throw new ForbiddenException('Anda tidak memiliki akses ke responsibility ini');
    }
    return responsibility;
  }

  async create(userId: string, dto: CreateResponsibilityDto) {
    await this.assertEntityOwnership(userId, dto.entityId);

    return this.prisma.responsibility.create({
      data: {
        entityId: dto.entityId,
        title: dto.title,
        type: dto.type,
        priority: dto.priority,
        dueDate: new Date(dto.dueDate),
        isRecurring: dto.isRecurring ?? false,
        recurrenceInterval: dto.recurrenceInterval ?? 'NONE',
        recurrenceCustomDays: dto.recurrenceCustomDays,
        estimatedCost: dto.estimatedCost,
      },
    });
  }

  async findAllForUser(
    userId: string,
    filters?: { status?: ResponsibilityStatus },
  ) {
    return this.prisma.responsibility.findMany({
      where: {
        deletedAt: null,
        status: filters?.status,
        entity: { userId, deletedAt: null },
      },
      include: { entity: { select: { id: true, name: true } } },
      orderBy: { dueDate: 'asc' },
    });
  }

  async findOne(userId: string, id: string) {
    const responsibility = await this.getOwnedResponsibility(userId, id);
    return this.prisma.responsibility.findUnique({
      where: { id: responsibility.id },
      include: {
        entity: true,
        attachments: { where: { deletedAt: null } },
        reminderRules: true,
        childInstances: true,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateResponsibilityDto) {
    const existing = await this.getOwnedResponsibility(userId, id);

    return this.prisma.responsibility.update({
      where: { id: existing.id },
      data: {
        title: dto.title,
        priority: dto.priority,
        status: dto.status,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        estimatedCost: dto.estimatedCost,
      },
    });
  }

  /**
   * Business rule inti: menyelesaikan responsibility.
   * - Status jadi COMPLETED, completedAt diisi.
   * - Kalau ada actualCost, dicatat sebagai Cost aktual.
   * - Kalau isRecurring, dibuat instance baru dengan dueDate berikutnya,
   *   terhubung via parentId ke root responsibility.
   * - Semua perubahan dicatat di ActivityLog milik entity.
   */
  async complete(userId: string, id: string, dto: CompleteResponsibilityDto) {
    const existing = await this.getOwnedResponsibility(userId, id);

    const result = await this.prisma.$transaction(async (tx) => {
      const completed = await tx.responsibility.update({
        where: { id: existing.id },
        data: {
          status: ResponsibilityStatus.COMPLETED,
          completedAt: new Date(),
        },
      });

      if (dto.actualCost !== undefined) {
        await tx.cost.create({
          data: {
            entityId: existing.entityId,
            responsibilityId: existing.id,
            amount: dto.actualCost,
            incurredAt: new Date(),
            note: dto.note,
          },
        });
      }

      let nextInstance = null;
      if (existing.isRecurring) {
        const nextDueDate = calculateNextDueDate(
          existing.dueDate,
          existing.recurrenceInterval,
          existing.recurrenceCustomDays,
        );

        nextInstance = await tx.responsibility.create({
          data: {
            entityId: existing.entityId,
            parentId: existing.parentId ?? existing.id,
            title: existing.title,
            type: existing.type,
            priority: existing.priority,
            dueDate: nextDueDate,
            isRecurring: true,
            recurrenceInterval: existing.recurrenceInterval,
            recurrenceCustomDays: existing.recurrenceCustomDays,
            estimatedCost: existing.estimatedCost,
            status: ResponsibilityStatus.UPCOMING,
          },
        });
      }

      await tx.activityLog.create({
        data: {
          entityId: existing.entityId,
          action: 'RESPONSIBILITY_COMPLETED',
          detail: {
            responsibilityId: existing.id,
            actualCost: dto.actualCost ?? null,
            nextInstanceId: nextInstance?.id ?? null,
          },
        },
      });

      return { completed, nextInstance };
    });

    return result;
  }

  async softDelete(userId: string, id: string) {
    const existing = await this.getOwnedResponsibility(userId, id);

    await this.prisma.responsibility.update({
      where: { id: existing.id },
      data: { deletedAt: new Date() },
    });

    return { message: 'Responsibility berhasil dihapus (soft delete)' };
  }
}
