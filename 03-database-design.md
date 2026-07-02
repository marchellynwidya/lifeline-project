# Lifeline — Database Design

> Asumsi yang dipakai: recurrence sederhana (interval tetap, bukan RRULE penuh), attachment storage via abstraction layer (local disk untuk dev, siap pindah ke MinIO/S3), single-user per akun (struktur tetap extensible ke household).

## 1. Prinsip Desain Skema

- Semua tabel utama pakai **UUID** sebagai primary key (bukan auto-increment) — lebih aman untuk expose di API, dan lebih siap untuk skenario terdistribusi di masa depan
- **Soft delete** di semua tabel penting via kolom `deletedAt` (nullable timestamp)
- **Audit fields** standar: `createdAt`, `updatedAt` di semua tabel
- Enum di-define eksplisit di Prisma, bukan string bebas, supaya validasi terjaga di level database
- Foreign key selalu `onDelete: Restrict` atau `SetNull` sesuai konteks — tidak ada cascade delete permanen (selaras prinsip "never permanently delete data")

## 2. Skema Prisma

```prisma
// schema.prisma

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// =========================
// USER
// =========================

model User {
  id            String   @id @default(uuid())
  email         String   @unique
  passwordHash  String
  name          String
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  deletedAt     DateTime?

  entities      Entity[]
  refreshTokens RefreshToken[]

  @@map("users")
}

model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
  revokedAt DateTime?

  user User @relation(fields: [userId], references: [id])

  @@map("refresh_tokens")
}

// =========================
// CATEGORY (predefined, hierarchical)
// =========================

model Category {
  id       String   @id @default(uuid())
  name     String
  slug     String   @unique
  parentId String?
  icon     String?

  parent   Category?  @relation("CategoryToCategory", fields: [parentId], references: [id])
  children Category[] @relation("CategoryToCategory")
  entities Entity[]

  @@map("categories")
}

// =========================
// ENTITY
// =========================

enum EntityStatus {
  ACTIVE
  ARCHIVED
  DISPOSED
}

model Entity {
  id          String       @id @default(uuid())
  userId      String
  categoryId  String
  name        String
  description String?
  status      EntityStatus @default(ACTIVE)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
  deletedAt   DateTime?

  user             User             @relation(fields: [userId], references: [id])
  category         Category         @relation(fields: [categoryId], references: [id])
  responsibilities Responsibility[]
  attachments      Attachment[]
  costs            Cost[]
  notes            Note[]
  activityLogs     ActivityLog[]
  tags             EntityTag[]

  @@index([userId])
  @@map("entities")
}

// =========================
// RESPONSIBILITY
// =========================

enum ResponsibilityType {
  RENEW
  PAY
  MAINTAIN
  REPLACE
  INSPECT
  BACKUP
  UPDATE
  VERIFY
  SERVICE
  OTHER
}

enum ResponsibilityStatus {
  UPCOMING
  DUE
  OVERDUE
  COMPLETED
  SKIPPED
}

enum ResponsibilityPriority {
  LOW
  MEDIUM
  HIGH
}

enum RecurrenceInterval {
  NONE
  DAILY
  WEEKLY
  MONTHLY
  YEARLY
  CUSTOM_DAYS
}

model Responsibility {
  id                 String                  @id @default(uuid())
  entityId           String
  parentId           String?                 // link ke responsibility induk kalau ini instance recurring
  title              String
  type               ResponsibilityType
  status             ResponsibilityStatus    @default(UPCOMING)
  priority           ResponsibilityPriority  @default(MEDIUM)
  dueDate            DateTime
  isRecurring        Boolean                 @default(false)
  recurrenceInterval RecurrenceInterval      @default(NONE)
  recurrenceCustomDays Int?                  // dipakai kalau recurrenceInterval = CUSTOM_DAYS
  estimatedCost      Decimal?                @db.Decimal(12, 2)
  completedAt        DateTime?
  createdAt          DateTime                @default(now())
  updatedAt          DateTime                @updatedAt
  deletedAt          DateTime?

  entity        Entity           @relation(fields: [entityId], references: [id])
  parent        Responsibility?  @relation("ResponsibilityRecurrence", fields: [parentId], references: [id])
  childInstances Responsibility[] @relation("ResponsibilityRecurrence")

  attachments      Attachment[]
  reminderRules    ReminderRule[]
  notificationLogs NotificationLog[]
  costs            Cost[]

  @@index([entityId])
  @@index([dueDate])
  @@index([status])
  @@map("responsibilities")
}

// =========================
// ATTACHMENT
// =========================

model Attachment {
  id               String   @id @default(uuid())
  entityId         String?
  responsibilityId String?
  fileName         String
  fileType         String
  fileSize         Int
  storagePath      String   // abstraksi: local path ATAU S3/MinIO key
  version          Int      @default(1)
  uploadedAt       DateTime @default(now())
  deletedAt        DateTime?

  entity         Entity?         @relation(fields: [entityId], references: [id])
  responsibility Responsibility? @relation(fields: [responsibilityId], references: [id])

  @@map("attachments")
}

// =========================
// COST
// =========================

model Cost {
  id               String   @id @default(uuid())
  entityId         String
  responsibilityId String?
  amount           Decimal  @db.Decimal(12, 2)
  currency         String   @default("IDR")
  incurredAt       DateTime
  note             String?
  createdAt        DateTime @default(now())

  entity         Entity          @relation(fields: [entityId], references: [id])
  responsibility Responsibility? @relation(fields: [responsibilityId], references: [id])

  @@index([entityId])
  @@map("costs")
}

// =========================
// NOTE
// =========================

model Note {
  id        String   @id @default(uuid())
  entityId  String
  content   String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  deletedAt DateTime?

  entity Entity @relation(fields: [entityId], references: [id])

  @@map("notes")
}

// =========================
// TAG (many-to-many via join table)
// =========================

model Tag {
  id     String      @id @default(uuid())
  name   String      @unique
  color  String?
  entities EntityTag[]

  @@map("tags")
}

model EntityTag {
  entityId String
  tagId    String

  entity Entity @relation(fields: [entityId], references: [id])
  tag    Tag    @relation(fields: [tagId], references: [id])

  @@id([entityId, tagId])
  @@map("entity_tags")
}

// =========================
// REMINDER RULE & NOTIFICATION LOG
// =========================

model ReminderRule {
  id               String @id @default(uuid())
  responsibilityId String
  daysBeforeDue    Int    // contoh: 7 artinya H-7

  responsibility Responsibility @relation(fields: [responsibilityId], references: [id])

  @@map("reminder_rules")
}

enum NotificationChannel {
  IN_APP
  EMAIL
}

model NotificationLog {
  id               String              @id @default(uuid())
  responsibilityId String
  channel          NotificationChannel
  sentAt           DateTime            @default(now())
  read             Boolean             @default(false)

  responsibility Responsibility @relation(fields: [responsibilityId], references: [id])

  @@map("notification_logs")
}

// =========================
// ACTIVITY LOG (audit trail)
// =========================

model ActivityLog {
  id         String   @id @default(uuid())
  entityId   String
  action     String   // contoh: "RESPONSIBILITY_COMPLETED", "ENTITY_UPDATED"
  detail     Json?
  createdAt  DateTime @default(now())

  entity Entity @relation(fields: [entityId], references: [id])

  @@map("activity_logs")
}
```

## 3. Catatan Desain per Tabel

**`Responsibility.parentId` (self-relation)**
Dipakai untuk merantai instance recurring. Saat Responsibility dengan `isRecurring = true` di-complete, sistem membuat row baru dengan `parentId` menunjuk ke Responsibility pertama (root), sehingga histori seluruh siklus bisa di-query lewat `childInstances`.

**`Attachment.entityId` dan `responsibilityId` sama-sama nullable**
Karena Attachment bisa nempel ke Entity langsung (misal foto STNK sebagai dokumen umum) atau ke Responsibility spesifik (misal bukti bayar pajak tahun ini). Validasi di level aplikasi: minimal salah satu harus terisi (business rule, bukan constraint DB — Prisma tidak punya native XOR constraint).

**`Attachment.storagePath`**
Sengaja generik (bukan `s3Key` atau `localPath`), supaya storage service di backend bisa switch provider (local disk ⇄ MinIO/S3) tanpa mengubah skema.

**`Cost` terpisah dari `Responsibility.estimatedCost`**
`estimatedCost` adalah prediksi (bisa diisi saat responsibility dibuat), sedangkan `Cost` adalah pencatatan aktual setelah selesai. Ini menjaga agar agregasi "pengeluaran bulan depan" (dari estimasi) tidak tercampur dengan "pengeluaran yang sudah terjadi" (dari Cost aktual).

**Kenapa tidak pakai cascade delete?**
Sesuai prinsip data ownership — kalau Entity dihapus, child records (Responsibility, Attachment, dst) tidak boleh ikut hilang otomatis. Alur yang benar: Entity di-soft-delete dulu (`deletedAt` terisi / status ARCHIVED), child records tetap ada untuk histori, dan baru dibersihkan lewat proses terpisah (misal: hard delete manual oleh user secara eksplisit di masa depan, bukan default behavior).

## 4. Indexing Strategy (MVP)

Index yang sudah ditambahkan di skema di atas, karena akan sering dipakai untuk query dashboard:
- `Entity.userId` — filter entity milik user
- `Responsibility.entityId` — ambil semua responsibility per entity
- `Responsibility.dueDate` — sorting/filtering untuk "apa yang perlu diperhatikan minggu ini"
- `Responsibility.status` — filter dashboard (UPCOMING/DUE/OVERDUE)
- `Cost.entityId` — agregasi biaya per entity

## 5. Yang Sengaja Disederhanakan di MVP

- Tidak ada tabel `Household`/`HouseholdMember` — struktur `userId` di Entity langsung menunjuk satu User, belum ada shared ownership
- `RecurrenceInterval` pakai enum tetap, bukan RRULE string kompleks
- Tidak ada tabel `FileVersion` terpisah — versioning attachment cukup pakai kolom `version` incremental di tabel `Attachment` sendiri (row baru per versi, terhubung lewat `entityId`/`responsibilityId` yang sama)

---

## Yang Perlu Dikonfirmasi Sebelum Lanjut ke Software Architecture / API Design

1. **Auth strategy** — email+password biasa dulu untuk MVP, atau langsung mau ada opsi login Google/OAuth juga dari awal?
2. Ada bagian skema di atas yang menurutmu kurang pas atau mau diubah sebelum kita lanjut ke desain arsitektur backend (folder structure NestJS, module boundaries) dan API design?

Kalau sudah oke, langkah berikutnya adalah **Software Architecture** (struktur modular monolith NestJS: module boundaries, layering, dan bagaimana tiap domain di atas dipetakan ke folder/module).
