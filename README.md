# LokaUMKM API — Backend REST API Manajemen UMKM

Backend REST API untuk pengelolaan kategori, produk, stok, dan transaksi pesanan UMKM menggunakan Node.js, Express.js, PostgreSQL (Supabase), dan Sequelize ORM.

## 1. Teknologi yang Digunakan
* **Runtime & Framework:** Node.js, Express.js
* **Database & ORM:** PostgreSQL (Supabase), Sequelize
* **Keamanan:** JWT (Access Token & Refresh Token), bcrypt, Role-Based Middleware
* **Dokumentasi API:** Swagger / OpenAPI (`/api-docs`)
* **Deployment:** Vercel

## 2. Cara Instalasi & Menjalankan Lokal
1. Clone repository ini.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL`, `JWT_SECRET`, dan `JWT_REFRESH_SECRET`.
4. Jalankan `node index.js`.

## 3. Link Penting
* **Live API (Vercel):** _(isi setelah deploy)_
* **Swagger Documentation:** _(isi `https://.../api-docs` setelah deploy)_
* **ERD (Google Docs):** _(isi link G-Docs)_
* **Use Case Diagram (Google Docs):** _(isi link G-Docs)_

## 4. Progress Mingguan (Weekly Progress)

Berikut adalah linimasa pengembangan proyek **LokaUMKM API** berdasarkan riwayat git commit:

### Minggu 1 (21 Desember 2026)
* **Inisialisasi & Setup Lingkungan** (`a2ebd67`, `d079f82`): Initial commit, instalasi dependensi Express.js & Sequelize, konfigurasi `.gitignore`, dan template `.env.example`.
* **Konfigurasi Database Cloud** (`18c08af`): Setup koneksi Sequelize ORM ke PostgreSQL Supabase dengan SSL untuk deployment Vercel.
* **Perancangan Model & Relasi Database** (`16c8e32`, `1937ed4`): Pembuatan 5 entitas utama (`User`, `Category`, `Product`, `Order`, `OrderItem`) beserta relasi One-to-Many antar tabel.
* **Entry Point Server & Config Deployment** (`6152f24`): Setup server Express di `index.js`, sinkronisasi tabel otomatis, dan konfigurasi `vercel.json`.