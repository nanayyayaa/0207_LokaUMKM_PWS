# LokaUMKM API — Backend REST API Manajemen UMKM

Backend REST API untuk pengelolaan kategori, produk, stok, transaksi pesanan UMKM, serta layanan asisten virtual (Chatbot) menggunakan **Node.js**, **Express.js**, **PostgreSQL (Supabase)**, dan **Sequelize ORM**.

---

## 1. Link Penting

- **Live API (Vercel):** https://0207-loka-umkm-pws.vercel.app
- **Swagger UI Documentation:** https://0207-loka-umkm-pws.vercel.app/api-docs
- **OpenAPI JSON:** https://0207-loka-umkm-pws.vercel.app/openapi.json
- **Tampilan Chatbot UI (Bonus):** https://0207-loka-umkm-pws.vercel.app/chatbot
- Laporan (ERD & Use Case Diagram - Google Docs): https://docs.google.com/document/d/1i6yq651SqwgHvuqFsdbY2DpKj8Q658e7ZcgR3c3puEw/edit?usp=sharing

---

## 2. Teknologi yang Digunakan

- **Runtime & Framework:** Node.js, Express.js
- **Database & ORM:** PostgreSQL (Supabase dengan SSL), Sequelize ORM
- **Keamanan & Autentikasi:** JWT (`access_token` & `refresh_token`), bcrypt, Role-Based Access Control (`admin` & `kasir`)
- **Dokumentasi API:** OpenAPI 3.0.3 & Swagger UI `5.36.0` (jsDelivr CDN, tanpa dependensi npm tambahan)
- **Pengujian:** Smoke Test menggunakan `node:test` (`npm test`)
- **Fitur Bonus:** Backend & UI Chatbot LokaUMKM (`/chatbot` & `POST /api/chatbot`) yang terhubung langsung ke database
- **Deployment:** Vercel Serverless

---

## 3. Cara Instalasi & Menjalankan di Lokal

1. Clone repository ini dan buka folder proyek di VS Code.
2. Jalankan `npm install` (atau `npm ci`).
3. Salin `.env.example` menjadi `.env`, lalu isi konfigurasi `DATABASE_URL`, `JWT_SECRET`, dan `JWT_REFRESH_SECRET`.
4. *(Opsional)* Jalankan `npm run seed` untuk mengisi akun awal (`admin` & `kasir`) serta data contoh kategori dan produk.
5. Jalankan `npm start` (atau `node index.js`).
6. Akses di browser:
   - Swagger UI: `http://localhost:3000/api-docs`
   - OpenAPI JSON: `http://localhost:3000/openapi.json`
   - Chatbot UI: `http://localhost:3000/chatbot`

---

## 4. Pengujian melalui Swagger UI

Akun bawaan hasil `npm run seed`:
- **Admin:** `admin@lokaumkm.id` / `admin123` *(akses penuh seluruh CRUDS & pesanan)*
- **Kasir:** `kasir@lokaumkm.id` / `kasir123` *(akses transaksi pesanan miliknya sendiri)*

Langkah pengujian di `/api-docs`:
1. Buka `POST /auth/login` (atau `POST /auth/register` untuk akun kasir baru), klik **Try it out**, isi `email` dan `password`, lalu klik **Execute**.
2. Salin nilai `access_token` dari respons JSON.
3. Klik tombol **Authorize** di kanan atas Swagger UI, masukkan token saja (**tanpa awalan `Bearer`**), klik **Authorize**, lalu **Close**.
4. Uji endpoint `Categories`, `Products`, `Orders`, dan `Chatbot` sesuai hak akses role.

---

## 5. Ringkasan Endpoint API (21 Operasi)

| Grup | Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Publik | Registrasi akun baru (default role: `kasir`) |
| **Auth** | `POST` | `/api/auth/login` | Publik | Login dan mendapatkan `access_token` & `refresh_token` |
| **Auth** | `POST` | `/api/auth/refresh-token` | Publik | Memperbarui `access_token` |
| **Auth** | `POST` | `/api/auth/logout` | JWT | Logout dan menghapus `refresh_token` |
| **Auth** | `GET` | `/api/auth/me` | JWT | Melihat profil user yang sedang login |
| **Categories** | `GET` | `/api/categories` | Publik | Daftar kategori (mendukung `?search=`) |
| **Categories** | `GET` | `/api/categories/:id` | Publik | Detail kategori beserta daftar produknya |
| **Categories** | `POST` | `/api/categories` | Admin | Tambah kategori baru |
| **Categories** | `PUT` | `/api/categories/:id` | Admin | Update data kategori |
| **Categories** | `DELETE` | `/api/categories/:id` | Admin | Hapus kategori (ditolak jika masih dipakai produk) |
| **Products** | `GET` | `/api/products` | Publik | Daftar produk (`search`, `category_id`, `min_price`, `max_price`, `page`, `limit`) |
| **Products** | `GET` | `/api/products/:id` | Publik | Detail produk berdasarkan ID |
| **Products** | `POST` | `/api/products` | Admin | Tambah produk baru |
| **Products** | `PUT` | `/api/products/:id` | Admin | Update data produk |
| **Products** | `DELETE` | `/api/products/:id` | Admin | Hapus produk (ditolak jika ada di riwayat pesanan) |
| **Orders** | `GET` | `/api/orders` | JWT | Daftar pesanan (admin: semua, kasir: miliknya sendiri) |
| **Orders** | `GET` | `/api/orders/:id` | JWT | Detail pesanan beserta item produknya |
| **Orders** | `POST` | `/api/orders` | JWT | Buat pesanan baru (hitung total & potong stok via Sequelize Transaction) |
| **Orders** | `PATCH` | `/api/orders/:id/status` | JWT | Ubah status (`process`, `finish`, `cancelled` + kembalikan stok otomatis) |
| **Orders** | `DELETE` | `/api/orders/:id` | Admin | Hapus pesanan (stok dikembalikan jika status masih `process`) |
| **Chatbot** | `POST` | `/api/chatbot` | Publik | Mengirim pesan ke asisten virtual LokaUMKM |

---

## 6. Deployment Vercel & Batas Pengujian

- **Deployment Vercel:** Express app diekspor melalui `module.exports = app` dengan konfigurasi `vercel.json`. Environment variables di Vercel menggunakan `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, dan `NODE_ENV=production`.
- **Smoke Test (`npm test`):** Memeriksa HTTP `200` untuk `/api-docs`, `/chatbot`, dan `/openapi.json`, kesesuaian 21 operasi dengan referensi schema, proteksi JWT tanpa token (`401`), validasi login kosong (`400`), serta validasi pesan chatbot kosong (`400`).

---

## 7. Progress Mingguan (Weekly Progress)

### Minggu 1 (14 – 21 Desember 2026)
- **Inisialisasi & Setup Lingkungan (`a2ebd67`, `d079f82`):** Initial commit, instalasi Express.js & Sequelize, konfigurasi `.gitignore`, dan template `.env.example`.
- **Konfigurasi Database Cloud (`18c08af`):** Setup koneksi Sequelize ORM ke PostgreSQL Supabase dengan SSL.
- **Perancangan Model & Relasi (`16c8e32`, `1937ed4`):** Pembuatan 5 entitas (`User`, `Category`, `Product`, `Order`, `OrderItem`) beserta relasi antar tabel.
- **Entry Point & Auth JWT (`6152f24`):** Setup `index.js`, `vercel.json`, autentikasi JWT (Access & Refresh Token), middleware role, dan CRUDS `Category`.
- **CRUDS Product & Transaksi Order (`5079b55`, `76c88ba`, `1daee78`, `f7d8bd5`):** Implementasi pencarian, filter, pagination produk, serta transaksi pesanan dan potong stok otomatis menggunakan Sequelize Transaction.
- **Dokumentasi Swagger (`88adb3e`, `d49956c`):** Pembuatan spesifikasi OpenAPI 3.0.3 (`docs/openapi.json`) dan Swagger UI (`/api-docs`).

### Minggu 2 (22 – 28 Desember 2026)
- **Smoke Test & Seeder (`d9b0bb5`, `630f923`):** Penambahan smoke test berbasis `node:test` (`npm test`) dan script seeder akun `admin`, `kasir`, serta data awal produk UMKM.
- **Fitur Bonus Chatbot & UI (`16c6308`, `59c95f2`):** Pembuatan backend chatbot terhubung database Supabase (`POST /api/chatbot`) dan antarmuka interaktif (`/chatbot`).
- **Error Handling & Update Dokumentasi (`23621cf`, `4503485`):** Penambahan global error handler (404 & validasi JSON), dokumentasi endpoint chatbot di Swagger, serta perluasan smoke test menjadi 6 pengujian lulus.
- **Deployment Production & Finalisasi Dokumentasi:** Deployment aplikasi ke Vercel (`https://0207-loka-umkm-pws.vercel.app`) dan pembaruan akhir `README.md`.
