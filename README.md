# SmartFalah — Sistem Informasi Pembayaran Sekolah (MI Nurul Falah)

Aplikasi web untuk pencatatan tagihan SPP dan LKS serta verifikasi pembayaran siswa di MI Nurul Falah. Dibangun dengan Laravel 11, PostgreSQL, React, Tailwind CSS, dan shadcn/ui.

## Fitur Utama

### Portal Wali Murid (`/`)
- **Autentikasi fleksibel**: masuk menggunakan username, nomor HP, email, atau NISN siswa.
- **Ringkasan tagihan**: melihat total tagihan, jumlah yang sudah dibayar, belum dibayar, dan menunggu verifikasi.
- **Unggah bukti transfer**: mengirim foto bukti transfer langsung dari halaman tagihan dengan penegakan pembayaran SPP secara berurutan dari bulan terlama.
- **Riwayat pembayaran**: memantau status verifikasi (lunas, menunggu verifikasi, atau ditolak beserta alasannya).

### Panel Admin TU (`/admin`)
- **Beranda**: ringkasan jumlah siswa lunas/belum lunas, total pemasukan, serta daftar tagihan dengan pencarian langsung dan filter kelas/jenis/status.
- **Data Siswa & Data Kelas**: pengelolaan data siswa (termasuk status siswa yatim yang otomatis dibebaskan dari tagihan SPP), relasi wali murid, serta progres pelunasan per kelas.
- **Pembayaran**: pencatatan pembayaran tunai langsung oleh TU dan verifikasi/penolakan bukti transfer dari wali murid.
- **Riwayat Transaksi & Laporan**: grafik pemasukan bulanan, rekap pembayaran per kelas, serta ekspor data ke format CSV/Excel.
- **Pengaturan**: konfigurasi identitas sekolah, rekening bank resmi, nominal default SPP/LKS, dan penerbitan tagihan massal.

## Kebutuhan Sistem

- PHP >= 8.2
- Composer
- Node.js >= 20 & npm
- PostgreSQL

## Instalasi Lokal

1. Clone repositori ini:
   ```bash
   git clone https://github.com/Fugakuuu/Project-MI.git
   cd Project-MI
   ```

2. Pasang dependensi PHP dan JavaScript:
   ```bash
   composer install
   npm install
   ```

3. Buat file `.env` di root proyek dan sesuaikan koneksi PostgreSQL:
   ```env
   APP_NAME=SmartFalah
   APP_ENV=local
   APP_KEY=
   APP_DEBUG=true
   APP_URL=http://127.0.0.1:8000

   DB_CONNECTION=pgsql
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=smartfalah
   DB_USERNAME=postgres
   DB_PASSWORD=password_anda

   FILESYSTEM_DISK=public
   ```
   Lalu generate application key:
   ```bash
   php artisan key:generate
   ```

4. Pastikan database PostgreSQL sudah dibuat, lalu jalankan migrasi (`database/migrations/`), seeder (`database/seeders/DatabaseSeeder.php`), dan tautan penyimpanan untuk bukti transfer (`storage/app/public` ke `public/storage`):
   ```bash
   php artisan migrate --seed
   php artisan storage:link
   ```

5. Build aset frontend dan jalankan server lokal:
   ```bash
   npm run build
   php artisan serve
   ```

## Akun Bawaan (Seeder)

- **Admin TU** (`/admin`): username `admin_tu`, kata sandi `minurulfalahadmin`
- **Wali Murid**:
  - username `ahmadsahroni`, kata sandi `minururfalah`
  - username `sitiaminah`, kata sandi `minurulfalahadmin`
