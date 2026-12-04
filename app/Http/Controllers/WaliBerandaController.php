<?php

namespace App\Http\Controllers;

use App\Models\PengaturanSekolah;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class WaliBerandaController extends Controller
{
    public function index(Request $request)
    {
        $pengguna = Auth::user();
        $daftarSiswa = $pengguna->daftarSiswa()->with('kelas')->get();

        $siswaAktifId = $request->query('siswa', $daftarSiswa->first()?->id);
        $siswaAktif = $daftarSiswa->firstWhere('id', $siswaAktifId) ?? $daftarSiswa->first();

        $statistik = [
            'total' => 0,
            'paid' => 0,
            'unpaid' => 0,
            'pending' => 0,
        ];

        $daftarTagihan = collect();
        if ($siswaAktif) {
            $daftarTagihan = $siswaAktif->daftarTagihan()
                ->with('kategori', 'pembayaranTerakhir')
                ->orderByDesc('tahun')
                ->orderByDesc('bulan')
                ->get();

            $statistik['total'] = $daftarTagihan->sum('nominal');
            $statistik['paid'] = $daftarTagihan->where('status', 'paid')->sum('nominal');
            $statistik['unpaid'] = $daftarTagihan->whereIn('status', ['unpaid', 'rejected'])->sum('nominal');
            $statistik['pending'] = $daftarTagihan->where('status', 'pending')->sum('nominal');
        }

        $pengaturan = PengaturanSekolah::saatIni();

        return view('parent.dashboard', [
            'students' => $daftarSiswa,
            'activeStudent' => $siswaAktif,
            'stats' => $statistik,
            'setting' => $pengaturan,
            'bills' => $daftarTagihan,
        ]);
    }
}
