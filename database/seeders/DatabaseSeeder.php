<?php

namespace Database\Seeders;

use App\Models\KategoriTagihan;
use App\Models\Kelas;
use App\Models\Pembayaran;
use App\Models\PengaturanSekolah;
use App\Models\Pengguna;
use App\Models\Siswa;
use App\Models\Tagihan;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Pengaturan Sekolah
        PengaturanSekolah::create([
            'nama_sekolah' => 'MI Nurul Falah',
            'tahun_ajaran' => '2026 / 2027',
            'nama_bank' => 'Bank BRI',
            'no_rekening' => '0123-4567-8910-112',
            'atas_nama_rekening' => 'MI Nurul Falah',
            'nominal_spp_default' => 55000,
            'nominal_lks_default' => 150000,
        ]);

        // 2. Pengguna (Admin TU & Wali Murid)
        $admin = Pengguna::create([
            'nama' => 'Raden Virgina Adelia Putri, S.Pd',
            'nama_pengguna' => 'admin_tu',
            'telepon' => '087865579786',
            'email' => 'tu@minurulfalah.sch.id',
            'peran' => 'admin',
            'kata_sandi' => Hash::make('minurulfalahadmin'),
        ]);

        $wali1 = Pengguna::create([
            'nama' => 'Ahmad Sahroni',
            'nama_pengguna' => 'ahmadsahroni',
            'telepon' => '081932101787',
            'email' => 'ahmad.sahroni@example.com',
            'peran' => 'parent',
            'kata_sandi' => Hash::make('minururfalah'),
        ]);

        $wali2 = Pengguna::create([
            'nama' => 'Siti Aminah',
            'nama_pengguna' => 'sitiaminah',
            'telepon' => '081234567890',
            'email' => 'siti.aminah@example.com',
            'peran' => 'parent',
            'kata_sandi' => Hash::make('minurulfalahadmin'),
        ]);

        // 3. Kelas
        $daftarKelas = [];
        foreach (['1 A', '2 A', '3 A', '4 A', '5 A', '6 A'] as $namaKelas) {
            $daftarKelas[$namaKelas] = Kelas::create(['nama' => $namaKelas]);
        }

        // 4. Kategori Tagihan
        $spp = KategoriTagihan::create(['nama' => 'SPP', 'tipe' => 'monthly']);
        $lks = KategoriTagihan::create(['nama' => 'LKS', 'tipe' => 'once']);

        // 5. Siswa
        $siswa1 = Siswa::create([
            'nisn' => '12345678910',
            'nama' => 'Muhammad Rizky',
            'kelas_id' => $daftarKelas['5 A']->id,
            'pengguna_wali_id' => $wali1->id,
            'status_yatim' => false,
            'catatan' => null,
        ]);

        $siswa2 = Siswa::create([
            'nisn' => '12345678911',
            'nama' => 'Aisyah Putri',
            'kelas_id' => $daftarKelas['4 A']->id,
            'pengguna_wali_id' => $wali2->id,
            'status_yatim' => true,
            'catatan' => 'Siswa yatim - dibebaskan dari tagihan SPP',
        ]);

        // 6. Tagihan & Pembayaran untuk Siswa 1
        $tagihanSep = Tagihan::create([
            'siswa_id' => $siswa1->id,
            'kategori_id' => $spp->id,
            'bulan' => 9,
            'tahun' => 2026,
            'nominal' => 55000,
            'jatuh_tempo' => '2026-09-10',
            'status' => 'paid',
            'dibuat_oleh' => $admin->id,
        ]);

        Pembayaran::create([
            'tagihan_id' => $tagihanSep->id,
            'siswa_id' => $siswa1->id,
            'metode' => 'cash',
            'jumlah_bayar' => 55000,
            'tanggal_bayar' => '2026-09-08',
            'status' => 'approved',
            'diverifikasi_oleh' => $admin->id,
            'diverifikasi_pada' => now()->subMonths(2),
        ]);

        $tagihanOkt = Tagihan::create([
            'siswa_id' => $siswa1->id,
            'kategori_id' => $spp->id,
            'bulan' => 10,
            'tahun' => 2026,
            'nominal' => 55000,
            'jatuh_tempo' => '2026-10-10',
            'status' => 'paid',
            'dibuat_oleh' => $admin->id,
        ]);

        Pembayaran::create([
            'tagihan_id' => $tagihanOkt->id,
            'siswa_id' => $siswa1->id,
            'metode' => 'transfer',
            'jumlah_bayar' => 55000,
            'tanggal_bayar' => '2026-10-09',
            'status' => 'approved',
            'diverifikasi_oleh' => $admin->id,
            'diverifikasi_pada' => now()->subMonth(),
        ]);

        Tagihan::create([
            'siswa_id' => $siswa1->id,
            'kategori_id' => $spp->id,
            'bulan' => 11,
            'tahun' => 2026,
            'nominal' => 55000,
            'jatuh_tempo' => '2026-11-10',
            'status' => 'unpaid',
            'dibuat_oleh' => $admin->id,
        ]);

        Tagihan::create([
            'siswa_id' => $siswa1->id,
            'kategori_id' => $spp->id,
            'bulan' => 12,
            'tahun' => 2026,
            'nominal' => 55000,
            'jatuh_tempo' => '2026-12-10',
            'status' => 'unpaid',
            'dibuat_oleh' => $admin->id,
        ]);

        $tagihanLks1 = Tagihan::create([
            'siswa_id' => $siswa1->id,
            'kategori_id' => $lks->id,
            'bulan' => null,
            'tahun' => 2026,
            'nominal' => 150000,
            'jatuh_tempo' => '2026-11-20',
            'status' => 'pending',
            'dibuat_oleh' => $admin->id,
        ]);

        Pembayaran::create([
            'tagihan_id' => $tagihanLks1->id,
            'siswa_id' => $siswa1->id,
            'metode' => 'transfer',
            'jumlah_bayar' => 150000,
            'tanggal_bayar' => '2026-11-15',
            'bukti_transfer' => null,
            'status' => 'pending',
        ]);

        // 7. Tagihan untuk Siswa 2 (Yatim: Tanpa SPP, hanya LKS)
        Tagihan::create([
            'siswa_id' => $siswa2->id,
            'kategori_id' => $lks->id,
            'bulan' => null,
            'tahun' => 2026,
            'nominal' => 150000,
            'jatuh_tempo' => '2026-11-20',
            'status' => 'unpaid',
            'dibuat_oleh' => $admin->id,
        ]);
    }
}
