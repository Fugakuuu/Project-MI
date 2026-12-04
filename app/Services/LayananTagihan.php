<?php

namespace App\Services;

use App\Models\KategoriTagihan;
use App\Models\Pembayaran;
use App\Models\Pengguna;
use App\Models\Siswa;
use App\Models\Tagihan;
use App\Notifications\NotifikasiStatusPembayaran;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class LayananTagihan
{
    /**
     * BR-01: Terbitkan tagihan untuk siswa terpilih, bebaskan siswa yatim dari SPP.
     * Mencegah duplikasi tagihan untuk siswa, kategori, bulan, dan tahun yang sama.
     */
    public function terbitkanTagihan(
        int $kategoriId,
        ?int $bulan,
        int $tahun,
        float $nominal,
        ?string $jatuhTempo,
        array $daftarSiswaId,
        int $dibuatOleh,
    ): array {
        $kategori = KategoriTagihan::findOrFail($kategoriId);
        $adalahSpp = strtoupper($kategori->nama) === 'SPP';

        if ($adalahSpp && (!$bulan || $bulan < 1 || $bulan > 12)) {
            throw ValidationException::withMessages([
                'bulan' => 'Bulan tagihan wajib dipilih untuk tagihan SPP.',
            ]);
        }

        if ($nominal <= 0) {
            throw ValidationException::withMessages([
                'nominal' => 'Nominal tagihan harus lebih besar dari 0.',
            ]);
        }

        $dibuat = 0;
        $dilewatiYatim = 0;
        $dilewatiDuplikat = 0;

        $daftarSiswa = Siswa::whereIn('id', $daftarSiswaId)->get();

        DB::transaction(function () use (
            $daftarSiswa,
            $kategori,
            $adalahSpp,
            $bulan,
            $tahun,
            $nominal,
            $jatuhTempo,
            $dibuatOleh,
            &$dibuat,
            &$dilewatiYatim,
            &$dilewatiDuplikat
        ) {
            $bulanTagihan = $adalahSpp ? $bulan : null;

            foreach ($daftarSiswa as $siswa) {
                if ($adalahSpp && $siswa->status_yatim) {
                    $dilewatiYatim++;
                    continue;
                }

                $sudahAda = Tagihan::query()
                    ->where('siswa_id', $siswa->id)
                    ->where('kategori_id', $kategori->id)
                    ->where('tahun', $tahun)
                    ->when($bulanTagihan === null, fn ($q) => $q->whereNull('bulan'), fn ($q) => $q->where('bulan', $bulanTagihan))
                    ->exists();

                if ($sudahAda) {
                    $dilewatiDuplikat++;
                    continue;
                }

                Tagihan::create([
                    'siswa_id' => $siswa->id,
                    'kategori_id' => $kategori->id,
                    'bulan' => $bulanTagihan,
                    'tahun' => $tahun,
                    'nominal' => $nominal,
                    'jatuh_tempo' => $jatuhTempo ?: null,
                    'status' => 'unpaid',
                    'dibuat_oleh' => $dibuatOleh,
                ]);

                $dibuat++;
            }
        });

        return [
            'dibuat' => $dibuat,
            'dilewati_yatim' => $dilewatiYatim,
            'dilewati_duplikat' => $dilewatiDuplikat,
        ];
    }

    /**
     * BR-02, BR-03, BR-04, BR-05: Wali murid mengunggah bukti transfer untuk satu tagihan.
     */
    public function kirimBuktiTransfer(Tagihan $tagihan, Pengguna $wali, UploadedFile $fileBukti): Pembayaran
    {
        $tagihan->loadMissing(['siswa.penggunaWali', 'kategori']);

        if ($tagihan->siswa->pengguna_wali_id !== $wali->id) {
            abort(403, 'Anda tidak memiliki akses ke tagihan siswa ini.');
        }

        if (!in_array($tagihan->status, ['unpaid', 'rejected'], true)) {
            throw ValidationException::withMessages([
                'proof_image' => 'Tagihan ini tidak dapat diunggah bukti pembayarannya karena berstatus ' . $tagihan->label_status . '.',
            ]);
        }

        if ($penghalang = $tagihan->dapatkanTagihanPenghalang()) {
            throw ValidationException::withMessages([
                'proof_image' => "Lunasi tagihan SPP bulan {$penghalang->label_periode} terlebih dahulu sebelum membayar {$tagihan->label_periode}.",
            ]);
        }

        $path = $fileBukti->store('bukti-transfer', 'public');

        return DB::transaction(function () use ($tagihan, $wali, $path) {
            $pembayaran = Pembayaran::create([
                'tagihan_id' => $tagihan->id,
                'siswa_id' => $tagihan->siswa_id,
                'metode' => 'transfer',
                'jumlah_bayar' => $tagihan->nominal,
                'tanggal_bayar' => now()->toDateString(),
                'bukti_transfer' => $path,
                'status' => 'pending',
            ]);

            $tagihan->update(['status' => 'pending']);

            $wali->notify(new NotifikasiStatusPembayaran(
                judul: 'Menunggu Verifikasi',
                isi: "Bukti transfer {$tagihan->kategori->nama} ({$tagihan->label_periode}) untuk {$tagihan->siswa->nama} berhasil diunggah dan sedang menunggu verifikasi TU.",
                status: 'pending',
                tagihanId: $tagihan->id,
                tautan: '/pembayaran',
            ));

            Pengguna::where('peran', 'admin')->each(function (Pengguna $admin) use ($tagihan) {
                $admin->notify(new NotifikasiStatusPembayaran(
                    judul: 'Bukti Transfer Baru',
                    isi: "{$tagihan->siswa->nama} mengunggah bukti transfer {$tagihan->kategori->nama} ({$tagihan->label_periode}) sebesar Rp" . number_format((float) $tagihan->nominal, 0, ',', '.'),
                    status: 'pending',
                    tagihanId: $tagihan->id,
                    tautan: '/admin/pembayaran',
                ));
            });

            return $pembayaran;
        });
    }

    /**
     * BR-02, BR-03, BR-05: Admin TU mencatat pembayaran tunai langsung.
     */
    public function catatPembayaranTunai(Tagihan $tagihan, Pengguna $admin, float $jumlahBayar, string $tanggalBayar): Pembayaran
    {
        $tagihan->loadMissing(['siswa.penggunaWali', 'kategori']);

        if ($tagihan->status === 'paid') {
            throw ValidationException::withMessages([
                'amount_paid' => 'Tagihan ini sudah lunas.',
            ]);
        }

        if ($penghalang = $tagihan->dapatkanTagihanPenghalang()) {
            throw ValidationException::withMessages([
                'amount_paid' => "Pembayaran SPP harus berurutan. Lunasi {$penghalang->label_periode} terlebih dahulu.",
            ]);
        }

        if (bccomp((string) $jumlahBayar, (string) $tagihan->nominal, 2) !== 0) {
            throw ValidationException::withMessages([
                'amount_paid' => 'Pembayaran harus dilakukan secara lunas (Rp' . number_format((float) $tagihan->nominal, 0, ',', '.') . '). Sistem tidak menerima cicilan.',
            ]);
        }

        return DB::transaction(function () use ($tagihan, $admin, $jumlahBayar, $tanggalBayar) {
            $pembayaran = Pembayaran::create([
                'tagihan_id' => $tagihan->id,
                'siswa_id' => $tagihan->siswa_id,
                'metode' => 'cash',
                'jumlah_bayar' => $jumlahBayar,
                'tanggal_bayar' => $tanggalBayar,
                'status' => 'approved',
                'diverifikasi_oleh' => $admin->id,
                'diverifikasi_pada' => now(),
            ]);

            $tagihan->update(['status' => 'paid']);

            if ($tagihan->siswa->penggunaWali) {
                $tagihan->siswa->penggunaWali->notify(new NotifikasiStatusPembayaran(
                    judul: 'Pembayaran Lunas',
                    isi: "Pembayaran tunai {$tagihan->kategori->nama} ({$tagihan->label_periode}) untuk {$tagihan->siswa->nama} telah dikonfirmasi lunas oleh TU.",
                    status: 'approved',
                    tagihanId: $tagihan->id,
                    tautan: '/riwayat',
                ));
            }

            return $pembayaran;
        });
    }

    /**
     * BR-05: Admin TU memverifikasi bukti transfer (setujui atau tolak dengan alasan).
     */
    public function verifikasiPembayaranTransfer(Pembayaran $pembayaran, Pengguna $admin, bool $disetujui, ?string $alasanPenolakan = null): Pembayaran
    {
        $pembayaran->loadMissing(['tagihan.kategori', 'siswa.penggunaWali']);

        if ($pembayaran->status !== 'pending') {
            throw ValidationException::withMessages([
                'status' => 'Pembayaran ini sudah diverifikasi sebelumnya.',
            ]);
        }

        if ($disetujui && ($penghalang = $pembayaran->tagihan->dapatkanTagihanPenghalang())) {
            throw ValidationException::withMessages([
                'status' => "Pembayaran SPP harus berurutan. {$penghalang->label_periode} belum lunas.",
            ]);
        }

        if (!$disetujui && blank($alasanPenolakan)) {
            throw ValidationException::withMessages([
                'rejection_reason' => 'Alasan penolakan wajib diisi agar orang tua dapat mengunggah ulang bukti yang sesuai.',
            ]);
        }

        return DB::transaction(function () use ($pembayaran, $admin, $disetujui, $alasanPenolakan) {
            $pembayaran->update([
                'status' => $disetujui ? 'approved' : 'rejected',
                'alasan_penolakan' => $disetujui ? null : $alasanPenolakan,
                'diverifikasi_oleh' => $admin->id,
                'diverifikasi_pada' => now(),
            ]);

            $pembayaran->tagihan->update([
                'status' => $disetujui ? 'paid' : 'rejected',
            ]);

            if ($pembayaran->siswa->penggunaWali) {
                $pembayaran->siswa->penggunaWali->notify(new NotifikasiStatusPembayaran(
                    judul: $disetujui ? 'Pembayaran Lunas' : 'Bukti Transfer Ditolak',
                    isi: $disetujui
                        ? "Pembayaran {$pembayaran->tagihan->kategori->nama} ({$pembayaran->tagihan->label_periode}) untuk {$pembayaran->siswa->nama} telah disetujui dan berstatus LUNAS."
                        : "Bukti transfer {$pembayaran->tagihan->kategori->nama} ({$pembayaran->tagihan->label_periode}) ditolak. Alasan: {$alasanPenolakan}",
                    status: $disetujui ? 'approved' : 'rejected',
                    tagihanId: $pembayaran->tagihan_id,
                    tautan: $disetujui ? '/riwayat' : '/pembayaran',
                ));
            }

            return $pembayaran;
        });
    }
}
