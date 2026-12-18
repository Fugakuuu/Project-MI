<?php

namespace App\Http\Controllers;

use App\Models\PengaturanSekolah;
use App\Models\Siswa;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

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
            'total_count' => 0,
            'paid' => 0,
            'unpaid' => 0,
            'pending' => 0,
            'pending_count' => 0,
        ];

        $daftarTagihan = collect();
        if ($siswaAktif) {
            $daftarTagihan = $siswaAktif->daftarTagihan()
                ->with('kategori', 'pembayaranTerakhir')
                ->orderByDesc('tahun')
                ->orderByDesc('bulan')
                ->get();

            $statistik['total'] = $daftarTagihan->sum('nominal');
            $statistik['total_count'] = $daftarTagihan->count();
            $statistik['paid'] = $daftarTagihan->where('status', 'paid')->sum('nominal');
            $statistik['unpaid'] = $daftarTagihan->whereIn('status', ['unpaid', 'rejected'])->sum('nominal');
            $statistik['pending'] = $daftarTagihan->where('status', 'pending')->sum('nominal');
            $statistik['pending_count'] = $daftarTagihan->where('status', 'pending')->count();
        }

        $pengaturan = PengaturanSekolah::saatIni();

        return view('parent.dashboard', [
            'students' => $daftarSiswa,
            'activeStudent' => $siswaAktif,
            'needsPasswordSetup' => Hash::check('minururfalah', $pengguna->kata_sandi),
            'stats' => $statistik,
            'setting' => $pengaturan,
            'bills' => $daftarTagihan,
        ]);
    }

    public function tambahAnak(Request $request)
    {
        $tervalidasi = $request->validate([
            'nis' => ['required', 'string', 'max:30'],
        ], [
            'nis.required' => 'NIS anak wajib diisi.',
        ]);

        $siswa = Siswa::where('nisn', trim($tervalidasi['nis']))->first();
        if (!$siswa) {
            return back()->withErrors(['nis' => 'Siswa dengan NIS tersebut tidak ditemukan.']);
        }

        if ($siswa->pengguna_wali_id && $siswa->pengguna_wali_id !== Auth::id()) {
            return back()->withErrors(['nis' => 'Siswa dengan NIS tersebut sudah tertaut ke akun wali lain.']);
        }

        $siswa->update(['pengguna_wali_id' => Auth::id()]);

        return redirect()->route('dashboard', ['siswa' => $siswa->id])
            ->with('success', "Data anak {$siswa->nama} berhasil ditambahkan.");
    }
}
