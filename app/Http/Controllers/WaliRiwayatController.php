<?php

namespace App\Http\Controllers;

use App\Models\Pembayaran;
use App\Models\PengaturanSekolah;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class WaliRiwayatController extends Controller
{
    public function index(Request $request)
    {
        $pengguna = Auth::user();
        $daftarSiswa = $pengguna->daftarSiswa()->with('kelas')->get();

        $siswaAktifId = $request->query('siswa', $daftarSiswa->first()?->id);
        $siswaAktif = $daftarSiswa->firstWhere('id', $siswaAktifId) ?? $daftarSiswa->first();

        $daftarPembayaran = collect();
        if ($siswaAktif) {
            $daftarPembayaran = Pembayaran::where('siswa_id', $siswaAktif->id)
                ->with('tagihan.kategori')
                ->orderBy('tanggal_bayar', 'desc')
                ->paginate(10);
        }

        $pengaturan = PengaturanSekolah::saatIni();

        return view('parent.riwayat', [
            'students' => $daftarSiswa,
            'activeStudent' => $siswaAktif,
            'payments' => $daftarPembayaran,
            'setting' => $pengaturan,
        ]);
    }
}
