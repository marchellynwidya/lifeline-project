export type EntityStatus = 'ACTIVE' | 'ARCHIVED' | 'DISPOSED';

export type ResponsibilityType =
  | 'RENEW'
  | 'PAY'
  | 'MAINTAIN'
  | 'REPLACE'
  | 'INSPECT'
  | 'BACKUP'
  | 'UPDATE'
  | 'VERIFY'
  | 'SERVICE'
  | 'OTHER';

export type ResponsibilityStatus =
  | 'UPCOMING'
  | 'DUE'
  | 'OVERDUE'
  | 'COMPLETED'
  | 'SKIPPED';

export type ResponsibilityPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export type RecurrenceInterval =
  | 'NONE'
  | 'DAILY'
  | 'WEEKLY'
  | 'MONTHLY'
  | 'YEARLY'
  | 'CUSTOM_DAYS';

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  icon: string | null;
  children?: Category[];
}

export interface Entity {
  id: string;
  userId: string;
  categoryId: string;
  name: string;
  description: string | null;
  status: EntityStatus;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  responsibilities?: Responsibility[];
  _count?: { responsibilities: number };
}

export interface Responsibility {
  id: string;
  entityId: string;
  parentId: string | null;
  title: string;
  type: ResponsibilityType;
  status: ResponsibilityStatus;
  priority: ResponsibilityPriority;
  dueDate: string;
  isRecurring: boolean;
  recurrenceInterval: RecurrenceInterval;
  recurrenceCustomDays: number | null;
  estimatedCost: string | null;
  completedAt: string | null;
  entity?: { id: string; name: string };
}

export interface Attachment {
  id: string;
  entityId: string | null;
  responsibilityId: string | null;
  fileName: string;
  fileType: string;
  fileSize: number;
  storagePath: string;
  version: number;
  uploadedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}
