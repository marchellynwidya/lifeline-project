# Lifeline — Problem & Business Analysis

## 1. Problem Statement

Seiring bertambahnya usia dan tanggung jawab, orang mengelola informasi administratif hidupnya secara tersebar — di kalender, email, WhatsApp, galeri foto, folder cloud, dan ingatan sendiri. Tidak ada satu tempat yang menjawab pertanyaan sederhana: **"Apa yang harus saya urus, dan kapan?"**

Akibatnya:

- Deadline penting terlewat (pajak, perpanjangan STNK, asuransi, sewa, langganan)
- Dokumen penting hilang atau susah dicari saat dibutuhkan mendadak
- Biaya rutin tidak diprediksi (denda, biaya tambahan)
- Tidak ada visibilitas: user tidak tahu apa yang perlu diperhatikan minggu depan sampai sudah terlambat

**Akar masalahnya bukan "lupa"** — orang sudah pakai reminder app, kalender, notes. Akar masalahnya adalah **fragmentasi**: setiap tanggung jawab hidup tersebar di alat yang berbeda-beda, tidak ada satu sistem yang menyatukan entitas (apa yang saya punya/urus) dengan tanggung jawabnya (apa yang harus dilakukan terhadapnya) dan dokumen pendukungnya.

## 2. Kenapa Reminder App / Kalender Tidak Cukup

| Kebutuhan | Reminder/Kalender | Lifeline |
|---|---|---|
| Ingat tanggal | ✅ | ✅ |
| Tahu ini tanggung jawab atas apa (entitas) | ❌ | ✅ |
| Simpan dokumen terkait di tempat yang sama | ❌ | ✅ |
| Riwayat: kapan terakhir dibayar/diperpanjang | ❌ | ✅ |
| Estimasi biaya bulan depan | ❌ | ✅ |
| Struktur berulang per jenis entitas (motor punya pajak+servis, laptop punya garansi) | ❌ | ✅ |

Reminder app mengingatkan "waktu". Lifeline mengelola "kepemilikan tanggung jawab" — entitas, histori, dokumen, dan biaya jadi satu kesatuan.

## 3. Target User (Persona Awal)

**Asumsi:** karena ini proyek dimulai dari mahasiswa Indonesia, persona awal diarahkan ke konteks lokal Indonesia dulu. Ini bisa disesuaikan.

### Persona 1 — "Rangga", Pekerja Muda Mandiri (25–32 tahun)
Baru mulai mengurus hidup sendiri: kos/kontrak sendiri, punya motor/mobil kredit, mulai punya asuransi & langganan streaming. Sering kena denda telat bayar pajak kendaraan karena tidak ada yang mengingatkan dengan konteks lengkap (kapan terakhir bayar, berapa besarnya, di mana dokumennya).

### Persona 2 — "Bu Sari", Kepala Rumah Tangga (35–50 tahun)
Mengelola tanggung jawab untuk seluruh keluarga: sertifikat rumah, pajak kendaraan beberapa unit, asuransi kesehatan anak, dokumen sekolah. Dokumen fisik dan digital tercecer di banyak tempat, sulit dicari saat dibutuhkan mendadak (klaim asuransi, urus sekolah).

### Persona 3 — "Dimas", Mahasiswa Tingkat Akhir / Fresh Graduate (20–24 tahun)
Mulai punya tanggung jawab pertama: KRS/dokumen akademik, kontrak kos, langganan digital, mulai mikirin dokumen kerja (KTP, ijazah, SKCK). Belum terbiasa mengelola dokumen penting sendiri.

## 4. Skenario Nyata (User Scenarios)

1. **Telat pajak motor** — Rangga beli motor kredit 2 tahun lalu. Pajak tahunan jatuh tempo tiap Maret, tapi karena hanya diingat lewat notes HP yang jarang dibuka, dia kena denda 2 tahun berturut-turut.
2. **Dokumen hilang saat genting** — Bu Sari butuh sertifikat rumah untuk pengajuan KPR tambahan, tapi dokumen fisik ada di map lama dan tidak yakin masih lengkap atau sudah ada di mana.
3. **Langganan menumpuk diam-diam** — Dimas lupa berapa banyak langganan digital yang aktif (Netflix, Spotify, cloud storage, domain project pribadi), baru sadar saat cek mutasi rekening bulanan membengkak tanpa penjelasan jelas.
4. **Servis kendaraan terlewat** — Rangga tidak tahu kapan terakhir servis motor, sehingga interval servis rutin jadi tidak terjaga dan berisiko merusak mesin.
5. **Klaim asuransi butuh riwayat** — Bu Sari perlu bukti pembayaran premi asuransi kesehatan 6 bulan terakhir untuk proses klaim, tapi bukti transfer tersebar di WhatsApp dan email.

## 5. Value Proposition

> **Lifeline menyatukan apa yang Anda miliki, tanggung jawab atasnya, dokumen pendukungnya, dan biayanya — dalam satu tempat yang bisa diandalkan.**

Bukan sekadar "diingatkan", tapi **dikelola**: histori lengkap, dokumen langsung terhubung ke entitasnya, dan visibilitas biaya ke depan.

## 6. Kenapa Ini Layak Dibangun (Bukan Sekadar Tugas Kuliah)

- Masalahnya universal dan berulang — setiap orang dewasa mengalami fragmentasi ini seiring bertambahnya tanggung jawab
- Kompetitor langsung (produk yang fokus spesifik ke "life responsibility", bukan calendar/notes/drive umum) relatif sedikit di pasar Indonesia
- Model domain (Entity → Responsibility) cukup general untuk berkembang ke banyak use case tanpa mengubah fondasi arsitektur

## 7. Batasan Awal (Scope Guard)

Berdasarkan constitution, hal-hal berikut **sengaja tidak dikerjakan** meskipun tergoda untuk ditambahkan:
- Tidak jadi task manager kerja/proyek (fokus tanggung jawab personal, bukan pekerjaan)
- Tidak jadi aplikasi kesehatan/medical record
- Tidak jadi aplikasi keuangan/accounting penuh (biaya di Lifeline hanya untuk *visibility* tanggung jawab, bukan pembukuan)
- Tidak ada fitur sosial/chat

---

## Pertanyaan yang Perlu Dijawab Sebelum Lanjut ke Domain Modeling

Aku butuh konfirmasi beberapa hal supaya domain model & database design berikutnya gak salah arah:

1. **Skala target awal:** ini dibangun untuk single-user (tiap akun kelola tanggung jawab sendiri), atau ada konsep keluarga/rumah tangga yang berbagi entitas (misal Bu Sari dan suaminya sama-sama bisa lihat pajak rumah)? Ini menentukan apakah perlu konsep "household/team" dari awal atau nanti saja.
2. **Notifikasi:** untuk versi awal, cukup in-app + email, atau perlu WhatsApp/push notification juga? Ini pengaruh ke arsitektur BullMQ/worker.
3. **Fokus MVP:** dari 3 persona di atas, mana yang mau jadi fokus utama dulu? Karena kalau langsung generalisir ke semua, domain modeling-nya bisa terlalu luas untuk MVP mahasiswa.

Jawab santai aja, gak perlu detail — aku lanjutin ke Domain Modeling begitu ada arahan.
