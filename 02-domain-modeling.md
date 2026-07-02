# Lifeline — Domain Modeling

> Asumsi yang dipakai (lihat dokumen 01): single-user untuk MVP, notifikasi in-app + email, fokus persona "pekerja muda mandiri". Struktur tetap dirancang general.

## 1. Konsep Inti

Semua hal di Lifeline berputar di sekitar dua konsep utama:

```
ENTITY  →  punya banyak  →  RESPONSIBILITY
```

- **Entity** = sesuatu yang kamu miliki/urus, yang menimbulkan tanggung jawab
- **Responsibility** = aksi yang harus dilakukan terhadap entity tersebut

Contoh konkret:
```
Entity: Motor Honda Vario (kategori: Vehicle > Motorcycle)
  └─ Responsibility: Bayar Pajak Tahunan (due: tiap Maret)
  └─ Responsibility: Servis Rutin (recurring: tiap 3 bulan)
  └─ Responsibility: Perpanjang STNK 5 tahunan
```

## 2. Entity — Detail Model

### Atribut Inti
| Field | Tipe | Keterangan |
|---|---|---|
| id | UUID | primary key |
| userId | UUID | pemilik entity |
| name | string | contoh: "Motor Honda Vario 2022" |
| categoryId | reference | lihat Category |
| status | enum | ACTIVE, ARCHIVED, DISPOSED |
| description | text (opsional) | catatan bebas |
| createdAt / updatedAt / deletedAt | timestamp | soft delete, sesuai prinsip "never permanently delete" |

### Relasi Entity
- 1 Entity → banyak Responsibility
- 1 Entity → banyak Attachment (dokumen terkait: BPKB, sertifikat, dsb)
- 1 Entity → banyak Cost (histori pengeluaran terkait entity ini)
- 1 Entity → banyak Note
- 1 Entity → banyak Tag (many-to-many)
- 1 Entity → banyak ActivityLog (audit trail perubahan)

### Category (Kategori Entity)

Category bersifat **hierarkis** (2 level cukup untuk MVP):

```
Vehicle
  ├─ Motorcycle
  └─ Car
Property
  ├─ House
  └─ Apartment
Document
  ├─ Passport
  ├─ Driving License (SIM)
  └─ Vehicle Registration (STNK/BPKB)
Electronic Device
  ├─ Laptop
  └─ Phone
Subscription
  ├─ Streaming
  └─ Domain/Hosting
Financial
  ├─ Insurance
  └─ Bank Account
```

**Keputusan desain:** Category MVP dibuat sebagai *predefined list* (bukan user-generated bebas) supaya:
1. Template Responsibility otomatis bisa disiapkan per kategori (misal Motorcycle otomatis suggest "Pajak Tahunan" + "Servis")
2. UI konsisten dan tidak berantakan
3. User tetap bisa tambah Entity dengan kategori "Lainnya" kalau tidak cocok

## 3. Responsibility — Detail Model

### Atribut Inti
| Field | Tipe | Keterangan |
|---|---|---|
| id | UUID | primary key |
| entityId | reference | milik entity mana |
| title | string | contoh: "Bayar Pajak Tahunan" |
| type | enum | RENEW, PAY, MAINTAIN, REPLACE, INSPECT, BACKUP, UPDATE, VERIFY, SERVICE, OTHER |
| status | enum | UPCOMING, DUE, OVERDUE, COMPLETED, SKIPPED |
| priority | enum | LOW, MEDIUM, HIGH |
| dueDate | date | tanggal jatuh tempo |
| isRecurring | boolean | apakah berulang |
| recurrenceRule | string (RRULE-like) | contoh: "tiap 1 tahun", "tiap 3 bulan" |
| estimatedCost | decimal (opsional) | prediksi biaya |
| createdAt / updatedAt / deletedAt | timestamp | soft delete |

### Relasi Responsibility
- 1 Responsibility → banyak Attachment (bukti bayar, dsb)
- 1 Responsibility → banyak CompletionHistory (histori tiap kali diselesaikan — penting untuk recurring)
- 1 Responsibility → banyak NotificationLog

### Status Lifecycle Responsibility

```
UPCOMING → DUE → OVERDUE
              ↓
         COMPLETED (atau SKIPPED)
              ↓
   (jika recurring) → instance baru dibuat otomatis dengan dueDate berikutnya
```

**Business rule penting:** untuk Responsibility recurring, saat status jadi COMPLETED, sistem membuat *instance* Responsibility baru untuk siklus berikutnya, dan yang lama dipindah ke CompletionHistory milik parent-nya (bukan dihapus). Ini menjaga histori tetap utuh sambil tetap ada satu "current active responsibility" yang jelas per entity.

## 4. Supporting Sub-Domains

### Attachment (Dokumen)
- Bisa menempel ke Entity langsung ATAU ke Responsibility spesifik
- Punya versioning (sesuai prinsip "every uploaded file has versions")
- Metadata: fileName, fileType, fileSize, uploadedAt, version

### Cost
- Merepresentasikan pengeluaran nyata (bukan estimasi) yang tercatat saat Responsibility diselesaikan
- Dipakai untuk agregasi "berapa saya akan keluar bulan depan" dan "berapa yang sudah saya keluarkan"
- **Batasan penting:** ini BUKAN accounting/pembukuan. Cost di Lifeline hanya untuk visibility tanggung jawab, tidak ada double-entry, tidak ada laporan keuangan kompleks.

### Note
- Catatan bebas per Entity atau Responsibility, sederhana (bukan rich document editor)

### Tag
- Many-to-many, untuk pengelompokan lintas kategori (misal tag "Keluarga", "Prioritas", "2026")

### NotificationLog / Reminder Rules
- Reminder Rule: aturan kapan reminder dikirim relatif ke dueDate (misal: H-7, H-1, H-0)
- NotificationLog: histori notifikasi yang sudah terkirim (in-app + email untuk MVP)

### ActivityLog (Audit Trail)
- Mencatat setiap perubahan penting pada Entity/Responsibility (siapa, kapan, apa yang berubah) — sesuai prinsip "everything important has audit logs"

## 5. Entity Relationship Diagram (Konseptual)

```
User
 └── 1:N ── Entity
              ├── N:1 ── Category
              ├── 1:N ── Responsibility
              │            ├── 1:N ── CompletionHistory
              │            ├── 1:N ── Attachment
              │            ├── 1:N ── ReminderRule
              │            └── 1:N ── NotificationLog
              ├── 1:N ── Attachment
              ├── 1:N ── Cost
              ├── 1:N ── Note
              ├── 1:N ── ActivityLog
              └── N:N ── Tag
```

## 6. Business Rules Kunci (Ringkasan)

1. Entity tidak pernah dihapus permanen → soft delete (status ARCHIVED/DISPOSED atau `deletedAt`)
2. Responsibility recurring selalu menghasilkan instance baru saat completed, histori lama tidak hilang
3. Attachment wajib terhubung minimal ke satu Entity (tidak boleh "mengambang")
4. Setiap perubahan status Responsibility (terutama COMPLETED) wajib tercatat di ActivityLog
5. Cost hanya tercatat saat Responsibility benar-benar completed dengan cost aktual — bukan saat estimasi dibuat
6. Kategori Entity bersifat predefined (MVP), tapi extensible untuk penambahan kategori baru oleh admin/dev, bukan bebas dibuat user

## 7. Yang Sengaja Belum Dimodelkan di MVP

Supaya scope tetap kecil dan jelas untuk versi pertama:
- Household/shared entity antar-user (disiapkan strukturnya nanti, belum diimplementasi)
- Reminder lewat WhatsApp/push notification (baru in-app + email)
- Rich text note editor (note tetap plain text/simple markdown dulu)
- Custom category buatan user sendiri

---

## Yang Perlu Dikonfirmasi Sebelum Lanjut ke Database Design

1. **Recurrence rule** — cukup pakai pilihan sederhana (harian/bulanan/tahunan/custom interval), atau perlu fleksibel penuh gaya RRULE (iCal) dari awal? Ini pengaruh ke kompleksitas skema & UI.
2. **Attachment storage** — dokumen (foto/PDF) disimpan di MinIO/S3 sesuai stack di constitution — apakah kamu sudah siap setup MinIO lokal untuk development, atau untuk sementara mau pakai local disk storage dulu biar setup lebih ringan?

Kalau oke, aku lanjut ke **Database Design (ERD detail + skema Prisma)** berikutnya.
