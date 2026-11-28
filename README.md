# Music Studio Booking API

REST API untuk sistem pemesanan studio musik yang dibangun menggunakan **NestJS, TypeScript, Prisma ORM, PostgreSQL, dan Supabase Storage**.

Project ini memungkinkan Customer melihat studio musik, memilih paket, membuat booking, dan mengirim bukti pembayaran. Admin dapat mengelola studio, paket, fasilitas, booking, serta memverifikasi pembayaran.

## Features

### Authentication & Authorization
- Register dan login Customer.
- Authentication menggunakan JWT.
- Password di-hash menggunakan bcrypt.
- Role-based access control: ADMIN dan CUSTOMER.
- Admin account dibuat melalui Prisma Seed.

### Studio Management
- Menampilkan daftar studio aktif.
- Admin dapat melihat seluruh studio, termasuk yang tidak aktif.
- Admin dapat membuat, memperbarui, dan menonaktifkan studio.
- Upload gambar studio menggunakan Supabase Storage.

### Package Management
- Mengelola paket studio.
- Mengatur durasi dan harga paket.
- Mengaktifkan dan menonaktifkan paket.

### Facility Management
- Mengelola fasilitas studio.
- Menghubungkan fasilitas dengan studio.

### Booking Management
- Customer dapat membuat booking.
- Mencegah jadwal booking yang bertabrakan.
- Menyimpan snapshot harga dan durasi paket.
- Booking memiliki batas pembayaran selama 15 menit.
- Booking yang kedaluwarsa otomatis berubah menjadi EXPIRED.
- Admin dapat melihat seluruh booking.

### Billing & Payment
- Billing dibuat otomatis ketika booking dibuat.
- Customer dapat melihat tagihan miliknya.
- Customer dapat mengunggah bukti pembayaran.
- Admin dapat menerima atau menolak pembayaran.
- Booking berubah menjadi CONFIRMED setelah pembayaran diverifikasi.

### File Storage
- Supabase Storage untuk gambar studio.
- Supabase Storage untuk bukti pembayaran.
- Bukti pembayaran disimpan dalam private bucket dan diakses melalui signed URL.

## Tech Stack

| Technology | Purpose |
|---|---|
| NestJS | Backend framework |
| TypeScript | Programming language |
| Prisma ORM | Database ORM |
| PostgreSQL | Database |
| Supabase | Database hosting and file storage |
| JWT | Authentication |
| Passport | Authentication strategy |
| bcrypt | Password hashing |
| Swagger | API documentation |
| class-validator | Request validation |
| Multer | File upload |
| @nestjs/schedule | Scheduled tasks |

## Project Structure

```text
music-studio-booking/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
│
├── src/
│   ├── auth/
│   ├── users/
│   ├── studios/
│   ├── packages/
│   ├── facilities/
│   ├── storage/
│   ├── bookings/
│   ├── billings/
│   ├── payments/
│   ├── prisma/
│   ├── app.module.ts
│   └── main.ts
│
├── .env.example
├── .gitignore
├── prisma7.config.ts
├── package.json
├── tsconfig.json
├── tsconfig.build.json
└── README.md
```

## Requirements

Pastikan sudah menginstal:

- Node.js
- npm
- PostgreSQL melalui Supabase
- Supabase account
- Git

## Installation

### 1. Clone Repository

```bash
git clone YOUR_REPOSITORY_URL
```

Masuk ke folder project:

```bash
cd music-studio-booking
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Salin `.env.example` menjadi `.env`.

Windows CMD:

```cmd
copy .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux / macOS:

```bash
cp .env.example .env
```

Kemudian isi konfigurasi `.env`:

```env
PORT=3000

DATABASE_URL="YOUR_DATABASE_URL"

JWT_SECRET="YOUR_JWT_SECRET"

ADMIN_NAME="Studio Admin"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="YOUR_ADMIN_PASSWORD"

SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="YOUR_SUPABASE_SERVICE_ROLE_KEY"
```

Gunakan credential dari project Supabase milik sendiri.

**Important:** Jangan mengunggah `.env` yang berisi credential asli ke repository publik.

### 4. Configure Supabase Storage

Buat dua bucket melalui Supabase Dashboard:

| Bucket | Visibility | Purpose |
|---|---|---|
| studio-images | Public | Studio images |
| payment-proofs | Private | Payment proofs |

Pastikan konfigurasi bucket sesuai dengan kebutuhan upload pada backend.

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Run Database Migration

Untuk development:

```bash
npx prisma migrate dev
```

Perintah ini akan menerapkan migration yang tersedia pada database.

### 7. Create Admin Account

Jalankan:

```bash
npx prisma db seed
```

Admin akan dibuat atau diperbarui berdasarkan konfigurasi Admin di `.env`.

### 8. Run Application

```bash
npm run start:dev
```

Backend akan berjalan di:

```text
http://localhost:3000
```

## API Documentation

Project menggunakan Swagger untuk dokumentasi dan pengujian API.

Swagger URL:

```text
http://localhost:3000/api
```

Melalui Swagger, pengguna dapat melihat endpoint, request body, response, dan mencoba API secara langsung.

## API Endpoints

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |

### Users

| Method | Endpoint | Access |
|---|---|---|
| GET | `/users` | Admin |

### Studios

| Method | Endpoint | Access |
|---|---|---|
| GET | `/studios/public` | Public |
| GET | `/studios` | Admin |
| GET | `/studios/:id` | Public |
| POST | `/studios` | Admin |
| PATCH | `/studios/:id` | Admin |
| DELETE | `/studios/:id` | Admin |
| POST | `/studios/:id/image` | Admin |

### Packages

| Method | Endpoint | Access |
|---|---|---|
| GET | `/packages/studio/:studioId` | Public |
| GET | `/packages` | Admin |
| POST | `/packages` | Admin |
| PATCH | `/packages/:id` | Admin |
| DELETE | `/packages/:id` | Admin |

### Facilities

| Method | Endpoint | Access |
|---|---|---|
| GET | `/facilities/studio/:studioId` | Public |
| GET | `/facilities` | Admin |
| POST | `/facilities` | Admin |
| PATCH | `/facilities/:id` | Admin |
| DELETE | `/facilities/:id` | Admin |
| PATCH | `/facilities/studio/:studioId` | Admin |

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| POST | `/bookings` | Customer |
| GET | `/bookings/my` | Customer |
| GET | `/bookings` | Admin |

### Billings

| Method | Endpoint | Access |
|---|---|---|
| GET | `/billings/my` | Customer |
| GET | `/billings` | Admin |
| GET | `/billings/:id` | Admin |

### Payments

| Method | Endpoint | Access |
|---|---|---|
| POST | `/payments` | Customer |
| GET | `/payments/my` | Customer |
| GET | `/payments` | Admin |
| POST | `/payments/:id/verify` | Admin |
| POST | `/payments/:id/reject` | Admin |

## User Roles

### Admin

Admin memiliki akses untuk:

- Mengelola studio.
- Mengelola paket studio.
- Mengelola fasilitas.
- Melihat seluruh booking.
- Melihat seluruh billing.
- Melihat pembayaran.
- Memverifikasi atau menolak pembayaran.
- Melihat daftar pengguna.

### Customer

Customer memiliki akses untuk:

- Register dan login.
- Melihat studio aktif.
- Melihat paket dan fasilitas studio.
- Membuat booking.
- Melihat riwayat booking.
- Melihat tagihan.
- Mengunggah bukti pembayaran.
- Melihat riwayat pembayaran.

## Booking Flow

```text
Customer Register / Login
          |
          v
Browse Studios
          |
          v
Select Package
          |
          v
Create Booking
          |
          v
Billing Created
          |
          v
Submit Payment Proof
          |
          v
Admin Verification
          |
       +--+--+
       |     |
       v     v
   Verified Rejected
       |     |
       v     v
  Confirmed Resubmit
   Booking
```

## Database

Database menggunakan PostgreSQL melalui Supabase.

Prisma ORM digunakan untuk mengelola model dan relasi database.

Migration development:

```bash
npx prisma migrate dev
```

Generate Prisma Client:

```bash
npx prisma generate
```

Seed Admin:

```bash
npx prisma db seed
```

## Security

- JWT authentication.
- Role-based authorization.
- Password hashing menggunakan bcrypt.
- Request validation menggunakan class-validator.
- Private storage untuk bukti pembayaran.
- Environment variables untuk menyimpan credential.
- Booking dan pembayaran memiliki pemeriksaan status.

## License

This project is developed for educational and portfolio purposes.
