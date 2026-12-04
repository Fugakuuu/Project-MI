<?php

namespace App\Http\Controllers;

use App\Models\PengaturanSekolah;
use App\Models\Tagihan;
use App\Services\LayananTagihan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class WaliTagihanController extends Controller
{
    public function index(Request $request)
    {
        $pengguna = Auth::user();
        $daftarSiswa = $pengguna->daftarSiswa()->with('kelas')->get();

        $siswaAktifId = $request->query('siswa', $daftarSiswa->first()?->id);
        $siswaAktif = $daftarSiswa->firstWhere('id', $siswaAktifId) ?? $daftarSiswa->first();

        $daftarTagihan = collect();
        if ($siswaAktif) {
            $daftarTagihan = $siswaAktif->daftarTagihan()
                ->with('kategori', 'pembayaranTerakhir')
                ->orderByRaw("CASE WHEN status = 'unpaid' THEN 1 WHEN status = 'rejected' THEN 2 WHEN status = 'pending' THEN 3 ELSE 4 END")
                ->orderBy('jatuh_tempo', 'asc')
                ->paginate(6);
        }

        $pengaturan = PengaturanSekolah::saatIni();

        return view('parent.pembayaran', [
            'students' => $daftarSiswa,
            'activeStudent' => $siswaAktif,
            'bills' => $daftarTagihan,
            'setting' => $pengaturan,
        ]);
    }

    public function unggahBukti(Request $request, Tagihan $tagihan, LayananTagihan $layananTagihan)
    {
        $pengguna = Auth::user();

        $daftarIdSiswa = $pengguna->daftarSiswa()->pluck('id');
        if (!$daftarIdSiswa->contains($tagihan->siswa_id)) {
            abort(403, 'Anda tidak memiliki akses ke tagihan ini.');
        }

        $request->validate([
            'proof_image' => ['required', 'image', 'max:2048'],
        ], [
            'proof_image.required' => 'Bukti transfer wajib diunggah.',
            'proof_image.image' => 'File harus berupa gambar (jpg, png, dll).',
            'proof_image.max' => 'Ukuran file maksimal 2 MB.',
        ]);

        try {
            $layananTagihan->kirimBuktiTransfer($tagihan, $pengguna, $request->file('proof_image'));
            return back()->with('success', 'Bukti transfer berhasil dikirim. Menunggu verifikasi admin.');
        } catch (\Exception $e) {
            return back()->withErrors(['proof_image' => $e->getMessage()]);
        }
    }
}
