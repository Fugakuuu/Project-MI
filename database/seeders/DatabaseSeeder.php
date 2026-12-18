<?php

namespace Database\Seeders;

use App\Models\KategoriTagihan;
use App\Models\Kelas;
use App\Models\PengaturanSekolah;
use App\Models\Pengguna;
use App\Models\Siswa;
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
            'no_rekening' => '0000-0000-0000-000',
            'atas_nama_rekening' => 'MI Nurul Falah',
            'nominal_spp_default' => 55000,
            'nominal_lks_default' => 150000,
        ]);

        // 2. Pengguna Admin (Dummy/Default untuk development)
        Pengguna::create([
            'nama' => 'Admin TU',
            'nama_pengguna' => 'admin',
            'telepon' => '081234567890',
            'email' => 'admin@example.com',
            'peran' => 'admin',
            'kata_sandi' => Hash::make('password'),
        ]);

        // 3. Kelas
        $daftarKelas = [];
        foreach (['1A', '1B', '2A', '2B', '3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B', '6C'] as $namaKelas) {
            $daftarKelas[$namaKelas] = Kelas::create(['nama' => $namaKelas]);
        }

        // 4. Kategori Tagihan
        KategoriTagihan::create(['nama' => 'SPP', 'tipe' => 'monthly']);
        KategoriTagihan::create(['nama' => 'LKS', 'tipe' => 'once']);

        // 5. Contoh Data Siswa (Dummy)
        $dataSiswa = [
            ['0000000001', 'Siswa Contoh 1', '1A', false],
            ['0000000002', 'Siswa Contoh 2', '1A', true],
            ['0000000003', 'Siswa Contoh 3', '2A', false],
        ];

        foreach ($dataSiswa as [$nisn, $nama, $kelas, $isYatim]) {
            Siswa::create([
                'nisn' => $nisn,
                'nama' => $nama,
                'kelas_id' => $daftarKelas[$kelas]->id,
                'pengguna_wali_id' => null,
                'status_yatim' => $isYatim,
                'catatan' => $isYatim ? 'Siswa yatim - Bebas Bayar' : null,
            ]);
        }
    }
}
