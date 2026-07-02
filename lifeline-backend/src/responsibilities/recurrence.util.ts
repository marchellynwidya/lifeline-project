import { RecurrenceInterval } from '@prisma/client';

export function calculateNextDueDate(
  currentDueDate: Date,
  interval: RecurrenceInterval,
  customDays?: number | null,
): Date {
  const next = new Date(currentDueDate);

  switch (interval) {
    case RecurrenceInterval.DAILY:
      next.setDate(next.getDate() + 1);
      break;
    case RecurrenceInterval.WEEKLY:
      next.setDate(next.getDate() + 7);
      break;
    case RecurrenceInterval.MONTHLY:
      next.setMonth(next.getMonth() + 1);
      break;
    case RecurrenceInterval.YEARLY:
      next.setFullYear(next.getFullYear() + 1);
      break;
    case RecurrenceInterval.CUSTOM_DAYS:
      next.setDate(next.getDate() + (customDays ?? 30));
      break;
    default:
      break;
  }

  return next;
}
