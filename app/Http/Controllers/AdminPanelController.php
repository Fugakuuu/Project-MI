<?php

namespace App\Http\Controllers;

use App\Models\KategoriTagihan;
use App\Models\Kelas;
use App\Models\Pembayaran;
use App\Models\PengaturanSekolah;
use App\Models\Pengguna;
use App\Models\Siswa;
use App\Models\Tagihan;
use App\Services\LayananTagihan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminPanelController extends Controller
{
    private function propertiBersama(): array
    {
        $pengguna = Auth::user();
        $pengaturan = PengaturanSekolah::saatIni();

        return [
            'user' => [
                'name' => $pengguna->nama,
                'email' => $pengguna->email ?: ($pengguna->nama_pengguna . '@minurulfalah.sch.id'),
            ],
            'setting' => [
                'school_name' => $pengaturan?->nama_sekolah ?? 'MI Nurul Falah',
                'academic_year' => $pengaturan?->tahun_ajaran ?? '2026 / 2027',
                'bank_name' => $pengaturan?->nama_bank ?? 'Bank BRI',
                'bank_account_no' => $pengaturan?->no_rekening ?? '',
                'bank_account_name' => $pengaturan?->atas_nama_rekening ?? '',
                'default_spp' => (float) ($pengaturan?->nominal_spp_default ?? 55000),
                'default_lks' => (float) ($pengaturan?->nominal_lks_default ?? 150000),
            ],
            'success' => session('success'),
            'errors' => session('errors') ? session('errors')->all() : [],
        ];
    }

    private function tampilkanAdmin(string $halaman, string $judul, array $properti = []): View
    {
        return view('layouts.react', [
            'title' => $judul . ' — SMARTFALAH Admin',
            'page' => $halaman,
            'props' => array_merge($this->propertiBersama(), $properti),
        ]);
    }

    public function beranda(Request $request): View|JsonResponse
    {
        $totalSiswa = Siswa::count();
        $jumlahSiswaLunas = Siswa::whereHas('daftarTagihan')
            ->whereDoesntHave('daftarTagihan', fn ($q) => $q->where('status', '!=', 'paid'))
            ->count();
        $jumlahSiswaBelum = max(0, $totalSiswa - $jumlahSiswaLunas);
        $persenLunas = $totalSiswa ? round(($jumlahSiswaLunas / $totalSiswa) * 100, 1) : 0;
        $persenBelum = $totalSiswa ? round(($jumlahSiswaBelum / $totalSiswa) * 100, 1) : 0;
        $totalPemasukan = (float) Pembayaran::where('status', 'approved')->sum('jumlah_bayar');

        $kueri = Tagihan::with(['siswa.kelas', 'kategori', 'pembayaranTerakhir'])
            ->orderByDesc('tahun')
            ->orderByDesc('bulan');

        if ($cari = trim((string) $request->query('q', ''))) {
            $kueri->whereHas('siswa', function ($q) use ($cari) {
                $q->where('nama', 'like', "%{$cari}%")
                    ->orWhere('nisn', 'like', "%{$cari}%");
            });
        }
        if ($kelasId = $request->query('kelas')) {
            $kueri->whereHas('siswa', fn ($q) => $q->where('kelas_id', $kelasId));
        }
        if ($kategoriId = $request->query('jenis')) {
            $kueri->where('kategori_id', $kategoriId);
        }
        if ($status = $request->query('status')) {
            $kueri->where('status', $status);
        }

        $daftarTagihan = $kueri->paginate(8)->withQueryString();

        $baris = collect($daftarTagihan->items())->map(fn (Tagihan $t) => [
            'id' => $t->id,
            'nisn' => $t->siswa?->nisn ?? '-',
            'student_name' => $t->siswa?->nama ?? '-',
            'class_name' => $t->siswa?->kelas?->nama ?? '-',
            'category_name' => $t->kategori?->nama ?? '-',
            'period_label' => $t->label_periode,
            'amount' => (float) $t->nominal,
            'status' => $t->status,
            'status_label' => $t->label_status,
            'payment_date' => $t->pembayaranTerakhir?->tanggal_bayar?->format('d M Y') ?? '-',
            'due_date' => $t->jatuh_tempo?->format('d M Y') ?? '-',
        ])->values();

        $paginasi = [
            'total' => $daftarTagihan->total(),
            'from' => $daftarTagihan->firstItem() ?? 0,
            'to' => $daftarTagihan->lastItem() ?? 0,
            'current_page' => $daftarTagihan->currentPage(),
            'last_page' => $daftarTagihan->lastPage(),
            'prev_url' => $daftarTagihan->previousPageUrl(),
            'next_url' => $daftarTagihan->nextPageUrl(),
        ];

        if ($request->wantsJson()) {
            return response()->json([
                'rows' => $baris,
                'pagination' => $paginasi,
            ]);
        }

        $pemasukanTunai = (float) Pembayaran::where('status', 'approved')->where('metode', 'cash')->sum('jumlah_bayar');
        $pemasukanTransfer = (float) Pembayaran::where('status', 'approved')->where('metode', 'transfer')->sum('jumlah_bayar');

        $rekapPerKelas = Kelas::with(['daftarSiswa.daftarTagihan'])->orderBy('nama')->get()->map(function (Kelas $k) {
            $total = $k->daftarSiswa->count();
            $lunas = 0;
            $bebas = 0;
            $terbayar = 0;
            foreach ($k->daftarSiswa as $s) {
                $byr = (float) $s->daftarTagihan->where('status', 'paid')->sum('nominal');
                $terbayar += $byr;
                if ($s->status_yatim) {
                    $bebas++;
                    continue;
                }
                $tot = (float) $s->daftarTagihan->sum('nominal');
                if ($tot > 0 && $byr >= $tot) {
                    $lunas++;
                }
            }
            return [
                'id' => $k->id,
                'name' => $k->nama,
                'total_siswa' => $total,
                'lunas' => $lunas,
                'bebas_bayar' => $bebas,
                'belum_lunas' => max(0, $total - $lunas - $bebas),
                'total_terbayar' => $terbayar,
            ];
        })->values();

        return $this->tampilkanAdmin('admin.beranda', 'Beranda', [
            'kpi' => [
                'total_siswa' => $totalSiswa,
                'lunas' => $jumlahSiswaLunas,
                'lunas_pct' => $persenLunas,
                'belum_lunas' => $jumlahSiswaBelum,
                'belum_pct' => $persenBelum,
                'total_penerimaan' => $totalPemasukan,
            ],
            'keuanganSummary' => [
                'total_pemasukan' => $totalPemasukan,
                'tunai' => $pemasukanTunai,
                'transfer' => $pemasukanTransfer,
            ],
            'rekapPerKelas' => $rekapPerKelas,
            'rows' => $baris,
            'pagination' => $paginasi,
            'filters' => [
                'q' => $request->query('q', ''),
                'kelas' => $request->query('kelas', ''),
                'jenis' => $request->query('jenis', ''),
                'status' => $request->query('status', ''),
            ],
            'classes' => Kelas::orderBy('nama')->get(['id', 'nama'])->map(fn ($k) => ['id' => $k->id, 'name' => $k->nama]),
            'categories' => KategoriTagihan::orderBy('nama')->get(['id', 'nama'])->map(fn ($c) => ['id' => $c->id, 'name' => $c->nama]),
        ]);
    }

    public function siswa(Request $request): View
    {
        $kueri = Siswa::with(['kelas', 'penggunaWali', 'daftarTagihan'])->orderBy('nama');

        if ($cari = trim((string) $request->query('q', ''))) {
            $kueri->where(function ($q) use ($cari) {
                $q->where('nama', 'like', "%{$cari}%")
                    ->orWhere('nisn', 'like', "%{$cari}%");
            });
        }
        if ($kelasId = $request->query('kelas')) {
            $kueri->where('kelas_id', $kelasId);
        }

        $semuaSiswa = $kueri->get()->map(function (Siswa $siswa) {
            $totalTagihan = (float) $siswa->daftarTagihan->sum('nominal');
            $terbayar = (float) $siswa->daftarTagihan->where('status', 'paid')->sum('nominal');
            $sisa = max(0, $totalTagihan - $terbayar);

            $status = 'Belum Bayar';
            $kunciStatus = 'unpaid';
            if ($siswa->status_yatim) {
                $status = 'Bebas Bayar';
                $kunciStatus = 'free';
            } elseif ($totalTagihan > 0 && $sisa <= 0) {
                $status = 'Lunas';
                $kunciStatus = 'paid';
            } elseif ($terbayar > 0 && $sisa > 0) {
                $status = 'Sebagian';
                $kunciStatus = 'partial';
            }

            return [
                'id' => $siswa->id,
                'nis' => $siswa->nisn,
                'nisn' => $siswa->nisn,
                'name' => $siswa->nama,
                'class_id' => $siswa->kelas_id,
                'class_name' => $siswa->kelas?->nama ?? '-',
                'parent_user_id' => $siswa->pengguna_wali_id,
                'parent_name' => $siswa->penggunaWali?->nama ?? '-',
                'is_yatim' => (bool) $siswa->status_yatim,
                'notes' => $siswa->catatan,
                'status' => $status,
                'status_key' => $kunciStatus,
                'total_tagihan' => $totalTagihan,
                'terbayar' => $terbayar,
                'sisa' => $sisa,
            ];
        });

        if ($filterStatus = $request->query('status')) {
            $semuaSiswa = $semuaSiswa->where('status_key', $filterStatus)->values();
        }

        $classSummaries = Kelas::with(['daftarSiswa.daftarTagihan'])->orderBy('nama')->get()->map(function (Kelas $k) {
            $total = $k->daftarSiswa->count();
            $lunas = 0;
            $bebas = 0;
            foreach ($k->daftarSiswa as $s) {
                if ($s->status_yatim) {
                    $bebas++;
                    continue;
                }
                $tot = $s->daftarTagihan->sum('nominal');
                $byr = $s->daftarTagihan->where('status', 'paid')->sum('nominal');
                if ($tot > 0 && $byr >= $tot) {
                    $lunas++;
                }
            }
            return [
                'id' => $k->id,
                'name' => $k->nama,
                'total_students' => $total,
                'paid_students' => $lunas,
                'free_students' => $bebas,
                'unpaid_students' => max(0, $total - $lunas - $bebas),
            ];
        });

        return $this->tampilkanAdmin('admin.siswa', 'Data Siswa', [
            'students' => $semuaSiswa->values(),
            'classSummaries' => $classSummaries,
            'classes' => Kelas::orderBy('nama')->get(['id', 'nama'])->map(fn ($k) => ['id' => $k->id, 'name' => $k->nama]),
            'parents' => Pengguna::where('peran', 'parent')->orderBy('nama')->get(['id', 'nama', 'nama_pengguna'])
                ->map(fn ($p) => ['id' => $p->id, 'name' => $p->nama, 'username' => $p->nama_pengguna]),
            'filters' => [
                'q' => $request->query('q', ''),
                'kelas' => $request->query('kelas', ''),
                'status' => $request->query('status', ''),
            ],
        ]);
    }

    public function simpanSiswa(Request $request): RedirectResponse
    {
        $nisInput = $request->input('nis') ?? $request->input('nisn');
        $request->merge(['nis' => $nisInput]);

        $tervalidasi = $request->validate([
            'nis' => ['required', 'string', 'max:30', 'unique:siswa,nisn'],
            'name' => ['required', 'string', 'max:120'],
            'class_id' => ['required', 'exists:kelas,id'],
            'parent_user_id' => ['nullable', 'exists:pengguna,id'],
            'is_yatim' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        Siswa::create([
            'nisn' => $tervalidasi['nis'],
            'nama' => $tervalidasi['name'],
            'kelas_id' => $tervalidasi['class_id'],
            'pengguna_wali_id' => $tervalidasi['parent_user_id'] ?: null,
            'status_yatim' => (bool) ($tervalidasi['is_yatim'] ?? false),
            'catatan' => $tervalidasi['notes'] ?? null,
        ]);

        return back()->with('success', 'Data siswa berhasil ditambahkan.');
    }

    public function perbaruiSiswa(Request $request, Siswa $siswa): RedirectResponse
    {
        $nisInput = $request->input('nis') ?? $request->input('nisn');
        $request->merge(['nis' => $nisInput]);

        $tervalidasi = $request->validate([
            'nis' => ['required', 'string', 'max:30', 'unique:siswa,nisn,' . $siswa->id],
            'name' => ['required', 'string', 'max:120'],
            'class_id' => ['required', 'exists:kelas,id'],
            'parent_user_id' => ['nullable', 'exists:pengguna,id'],
            'is_yatim' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $isYatim = (bool) ($tervalidasi['is_yatim'] ?? false);

        $siswa->update([
            'nisn' => $tervalidasi['nis'],
            'nama' => $tervalidasi['name'],
            'kelas_id' => $tervalidasi['class_id'],
            'pengguna_wali_id' => $tervalidasi['parent_user_id'] ?: null,
            'status_yatim' => $isYatim,
            'catatan' => $tervalidasi['notes'] ?? null,
        ]);

        if ($isYatim) {
            $siswa->daftarTagihan()->where('status', 'unpaid')->delete();
        }

        return back()->with('success', 'Data siswa berhasil diperbarui.');
    }

    public function hapusSiswa(Siswa $siswa): RedirectResponse
    {
        $siswa->daftarPembayaran()->delete();
        $siswa->daftarTagihan()->delete();
        $siswa->delete();

        return back()->with('success', 'Data siswa berhasil dihapus.');
    }

    public function kelas(): View
    {
        $daftarKelas = Kelas::with(['daftarSiswa.daftarTagihan'])->orderBy('nama')->get()->map(function (Kelas $kelas) {
            $total = $kelas->daftarSiswa->count();
            $lunas = 0;
            $sebagian = 0;
            $belum = 0;

            foreach ($kelas->daftarSiswa as $siswa) {
                $totalNominal = (float) $siswa->daftarTagihan->sum('nominal');
                $sudahBayar = (float) $siswa->daftarTagihan->where('status', 'paid')->sum('nominal');
                if ($totalNominal > 0 && $sudahBayar >= $totalNominal) {
                    $lunas++;
                } elseif ($sudahBayar > 0) {
                    $sebagian++;
                } else {
                    $belum++;
                }
            }

            return [
                'id' => $kelas->id,
                'name' => $kelas->nama,
                'total_siswa' => $total,
                'lunas' => $lunas,
                'sebagian' => $sebagian,
                'belum' => $belum,
                'percentage' => $total > 0 ? (int) round(($lunas / $total) * 100) : 0,
            ];
        });

        return $this->tampilkanAdmin('admin.kelas', 'Data Kelas', [
            'kpi' => [
                'total_kelas' => $daftarKelas->count(),
                'total_siswa' => $daftarKelas->sum('total_siswa'),
                'lunas' => $daftarKelas->sum('lunas'),
                'belum_sebagian' => $daftarKelas->sum('sebagian') + $daftarKelas->sum('belum'),
            ],
            'classes' => $daftarKelas->values(),
        ]);
    }

    public function simpanKelas(Request $request): RedirectResponse
    {
        $tervalidasi = $request->validate([
            'name' => ['required', 'string', 'max:30', 'unique:kelas,nama'],
        ]);

        Kelas::create(['nama' => $tervalidasi['name']]);

        return back()->with('success', 'Kelas baru berhasil ditambahkan.');
    }

    public function buktiPembayaran(Pembayaran $pembayaran)
    {
        if (!$pembayaran->bukti_transfer) {
            abort(404);
        }

        $path = storage_path('app/public/' . $pembayaran->bukti_transfer);
        if (!file_exists($path)) {
            $altPath = public_path('storage/' . $pembayaran->bukti_transfer);
            if (file_exists($altPath)) {
                return response()->file($altPath);
            }
            abort(404);
        }

        return response()->file($path);
    }

    public function pembayaran(): View
    {
        $totalTransaksi = Pembayaran::count();
        $menungguVerifikasi = Pembayaran::with(['siswa.kelas', 'tagihan.kategori'])
            ->where('status', 'pending')
            ->latest('tanggal_bayar')
            ->latest('id')
            ->get()
            ->map(fn (Pembayaran $p) => [
                'id' => $p->id,
                'payment_date' => $p->tanggal_bayar?->format('d M Y') ?? '-',
                'student_name' => $p->siswa?->nama ?? '-',
                'class_name' => $p->siswa?->kelas?->nama ?? '-',
                'category_name' => $p->tagihan?->kategori?->nama ?? '-',
                'period_label' => $p->tagihan?->label_periode ?? '-',
                'amount_paid' => (float) $p->jumlah_bayar,
                'method_label' => $p->label_metode,
                'metode' => $p->metode,
                'proof_url' => $p->bukti_transfer ? route('admin.pembayaran.bukti', $p->id) : null,
            ])->values();

        $semuaPembayaran = Pembayaran::with(['siswa.kelas', 'tagihan.kategori'])
            ->latest('tanggal_bayar')
            ->latest('id')
            ->limit(25)
            ->get()
            ->map(fn (Pembayaran $p) => [
                'id' => $p->id,
                'payment_date' => $p->tanggal_bayar?->format('d M Y') ?? '-',
                'student_name' => $p->siswa?->nama ?? '-',
                'class_name' => $p->siswa?->kelas?->nama ?? '-',
                'category_name' => $p->tagihan?->kategori?->nama ?? '-',
                'period_label' => $p->tagihan?->label_periode ?? '-',
                'amount_paid' => (float) $p->jumlah_bayar,
                'method_label' => $p->label_metode,
                'metode' => $p->metode,
                'status' => $p->status,
                'status_label' => $p->status === 'approved' ? 'Terverifikasi' : $p->label_status,
                'proof_url' => $p->bukti_transfer ? route('admin.pembayaran.bukti', $p->id) : null,
                'notes' => $p->catatan_admin,
                'verified_at' => $p->diverifikasi_pada?->format('d M Y H:i'),
            ])->values();

        $totalTerverifikasi = (float) Pembayaran::where('status', 'approved')->sum('jumlah_bayar');

        $daftarSiswa = Siswa::with('kelas')->orderBy('nama')->get(['id', 'nama', 'nisn', 'kelas_id'])
            ->map(fn ($s) => [
                'id' => $s->id,
                'name' => $s->nama,
                'nisn' => $s->nisn,
                'class_name' => $s->kelas?->nama ?? '-',
            ]);

        $tagihanBelumLunas = Tagihan::with('kategori')
            ->whereIn('status', ['unpaid', 'rejected'])
            ->orderBy('tahun')
            ->orderBy('bulan')
            ->get()
            ->map(fn (Tagihan $t) => [
                'id' => $t->id,
                'student_id' => $t->siswa_id,
                'category_id' => $t->kategori_id,
                'category_name' => $t->kategori?->nama ?? '-',
                'period_label' => $t->label_periode,
                'amount' => (float) $t->nominal,
            ]);

        return $this->tampilkanAdmin('admin.pembayaran', 'Pembayaran', [
            'kpi' => [
                'total_transaksi' => $totalTransaksi,
                'menunggu_verifikasi' => $menungguVerifikasi->count(),
                'total_terverifikasi' => $totalTerverifikasi,
            ],
            'pendingPayments' => $menungguVerifikasi,
            'allPayments' => $semuaPembayaran,
            'students' => $daftarSiswa,
            'categories' => KategoriTagihan::orderBy('nama')->get(['id', 'nama'])->map(fn ($c) => ['id' => $c->id, 'name' => $c->nama]),
            'unpaidBills' => $tagihanBelumLunas,
        ]);
    }

    public function simpanPembayaranTunai(Request $request, LayananTagihan $layananTagihan): RedirectResponse
    {
        $tervalidasi = $request->validate([
            'bill_id' => ['required', 'exists:tagihan,id'],
            'amount_paid' => ['nullable', 'numeric', 'min:0'],
            'payment_date' => ['nullable', 'date'],
        ], [
            'bill_id.required' => 'Pilih tagihan siswa terlebih dahulu.',
        ]);

        $tagihan = Tagihan::findOrFail($tervalidasi['bill_id']);
        $jumlahBayar = (float) ($tervalidasi['amount_paid'] ?? $tagihan->nominal);
        $tanggalBayar = $tervalidasi['payment_date'] ?? now()->toDateString();

        try {
            $layananTagihan->catatPembayaranTunai($tagihan, Auth::user(), $jumlahBayar, $tanggalBayar);
            return back()->with('success', 'Pembayaran tunai berhasil dicatat dan diverifikasi.');
        } catch (\Exception $e) {
            return back()->withErrors(['bill_id' => $e->getMessage()]);
        }
    }

    public function verifikasiPembayaran(Request $request, Pembayaran $pembayaran, LayananTagihan $layananTagihan): RedirectResponse
    {
        $tervalidasi = $request->validate([
            'decision' => ['required', 'in:approved,rejected'],
            'rejection_reason' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            $disetujui = $tervalidasi['decision'] === 'approved';
            $layananTagihan->verifikasiPembayaranTransfer(
                $pembayaran,
                Auth::user(),
                $disetujui,
                $tervalidasi['rejection_reason'] ?? null
            );

            return back()->with('success', $disetujui ? 'Pembayaran berhasil diverifikasi.' : 'Bukti transfer ditolak.');
        } catch (\Exception $e) {
            return back()->withErrors(['payment' => $e->getMessage()]);
        }
    }

    public function riwayat(Request $request): View|JsonResponse
    {
        $kueri = Pembayaran::with(['siswa.kelas', 'tagihan.kategori'])
            ->latest('tanggal_bayar')
            ->latest('id');

        if ($cari = trim((string) $request->query('q', ''))) {
            $kueri->whereHas('siswa', function ($q) use ($cari) {
                $q->where('nama', 'like', "%{$cari}%")
                    ->orWhere('nisn', 'like', "%{$cari}%");
            });
        }
        if ($kelasId = $request->query('kelas')) {
            $kueri->whereHas('siswa', fn ($q) => $q->where('kelas_id', $kelasId));
        }
        if ($status = $request->query('status')) {
            $kueri->where('status', $status);
        }

        $totalTerfilter = (clone $kueri)->count();
        $totalTerverifikasi = (float) (clone $kueri)->where('status', 'approved')->sum('jumlah_bayar');
        $totalMenunggu = (clone $kueri)->where('status', 'pending')->count();

        $daftarPembayaran = $kueri->paginate(10)->withQueryString();

        $baris = collect($daftarPembayaran->items())->map(fn (Pembayaran $p) => [
            'id' => $p->id,
            'payment_date' => $p->tanggal_bayar?->format('d M Y') ?? '-',
            'student_name' => $p->siswa?->nama ?? '-',
            'class_name' => $p->siswa?->kelas?->nama ?? '-',
            'category_name' => $p->tagihan?->kategori?->nama ?? '-',
            'period_label' => $p->tagihan?->label_periode ?? '-',
            'amount_paid' => (float) $p->jumlah_bayar,
            'method_label' => $p->label_metode,
            'metode' => $p->metode,
            'status' => $p->status,
            'status_label' => $p->status === 'approved' ? 'Terverifikasi' : $p->label_status,
            'proof_url' => $p->bukti_transfer ? route('admin.pembayaran.bukti', $p->id) : null,
            'notes' => $p->catatan_admin,
            'verified_at' => $p->diverifikasi_pada?->format('d M Y H:i'),
        ])->values();

        $kpi = [
            'total_transaksi' => $totalTerfilter,
            'total_terverifikasi' => $totalTerverifikasi,
            'menunggu_verifikasi' => $totalMenunggu,
        ];
        $paginasi = [
            'total' => $daftarPembayaran->total(),
            'from' => $daftarPembayaran->firstItem() ?? 0,
            'to' => $daftarPembayaran->lastItem() ?? 0,
            'current_page' => $daftarPembayaran->currentPage(),
            'last_page' => $daftarPembayaran->lastPage(),
            'prev_url' => $daftarPembayaran->previousPageUrl(),
            'next_url' => $daftarPembayaran->nextPageUrl(),
        ];

        if ($request->wantsJson()) {
            return response()->json([
                'kpi' => $kpi,
                'rows' => $baris,
                'pagination' => $paginasi,
            ]);
        }

        return $this->tampilkanAdmin('admin.riwayat', 'Riwayat Transaksi', [
            'kpi' => $kpi,
            'rows' => $baris,
            'pagination' => $paginasi,
            'filters' => [
                'q' => $request->query('q', ''),
                'kelas' => $request->query('kelas', ''),
                'status' => $request->query('status', ''),
            ],
            'classes' => Kelas::orderBy('nama')->get(['id', 'nama'])->map(fn ($k) => ['id' => $k->id, 'name' => $k->nama]),
        ]);
    }

    public function laporanKeuangan(Request $request): View
    {
        $tahun = (int) $request->query('tahun', now()->year);
        $daftarTahun = [2024, 2025, 2026, 2027];

        $bulananMentah = Pembayaran::where('status', 'approved')
            ->whereYear('tanggal_bayar', $tahun)
            ->get(['tanggal_bayar', 'jumlah_bayar'])
            ->groupBy(fn (Pembayaran $p) => (int) $p->tanggal_bayar?->month)
            ->map(fn ($items) => (float) $items->sum('jumlah_bayar'));

        $bulanSingkat = [1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr', 5 => 'Mei', 6 => 'Jun', 7 => 'Jul', 8 => 'Ags', 9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des'];
        $dataGrafik = [];
        foreach ($bulanSingkat as $angka => $label) {
            $dataGrafik[] = [
                'month' => $label,
                'total' => (float) ($bulananMentah[$angka] ?? 0),
            ];
        }

        $totalPemasukan = collect($dataGrafik)->sum('total');
        $bulanAktif = collect($dataGrafik)->where('total', '>', 0);
        $rataRata = $bulanAktif->count() > 0 ? round($totalPemasukan / $bulanAktif->count()) : 0;
        $bulanTerbaik = collect($dataGrafik)->sortByDesc('total')->first();

        return $this->tampilkanAdmin('admin.laporan-keuangan', 'Laporan Keuangan', [
            'year' => $tahun,
            'years' => $daftarTahun,
            'kpi' => [
                'total_pemasukan' => $totalPemasukan,
                'rata_rata' => $rataRata,
                'bulan_terbaik' => $bulanTerbaik && $bulanTerbaik['total'] > 0
                    ? $bulanTerbaik['month'] . ' (Rp ' . number_format($bulanTerbaik['total'], 0, ',', '.') . ')'
                    : '-',
            ],
            'chartData' => $dataGrafik,
            'statusBreakdown' => [
                'lunas' => Tagihan::where('tahun', $tahun)->where('status', 'paid')->count(),
                'menunggu' => Tagihan::where('tahun', $tahun)->where('status', 'pending')->count(),
                'belum' => Tagihan::where('tahun', $tahun)->whereIn('status', ['unpaid', 'rejected'])->count(),
            ],
        ]);
    }

    public function laporanRekap(): View
    {
        $daftarKelas = Kelas::with(['daftarSiswa.daftarTagihan'])->orderBy('nama')->get()->map(function (Kelas $kelas) {
            $total = $kelas->daftarSiswa->count();
            $lunas = 0;
            $sebagian = 0;
            $belum = 0;

            foreach ($kelas->daftarSiswa as $siswa) {
                $totalNominal = (float) $siswa->daftarTagihan->sum('nominal');
                $sudahBayar = (float) $siswa->daftarTagihan->where('status', 'paid')->sum('nominal');
                if ($totalNominal > 0 && $sudahBayar >= $totalNominal) {
                    $lunas++;
                } elseif ($sudahBayar > 0) {
                    $sebagian++;
                } else {
                    $belum++;
                }
            }

            return [
                'id' => $kelas->id,
                'name' => $kelas->nama,
                'total_siswa' => $total,
                'lunas' => $lunas,
                'sebagian' => $sebagian,
                'belum' => $belum,
                'percentage' => $total > 0 ? (int) round(($lunas / $total) * 100) : 0,
            ];
        });

        return $this->tampilkanAdmin('admin.laporan-rekap', 'Rekap Pembayaran', [
            'classes' => $daftarKelas->values(),
        ]);
    }

    public function pengaturan(): View
    {
        return $this->tampilkanAdmin('admin.pengaturan', 'Penetapan Tagihan', [
            'categories' => KategoriTagihan::orderBy('nama')->get(['id', 'nama', 'tipe'])
                ->map(fn ($c) => ['id' => $c->id, 'name' => $c->nama, 'type' => $c->tipe]),
            'classes' => Kelas::orderBy('nama')->get(['id', 'nama'])
                ->map(fn ($k) => ['id' => $k->id, 'name' => $k->nama]),
            'students' => Siswa::with('kelas')->orderBy('nama')->get(['id', 'nama', 'nisn', 'kelas_id', 'status_yatim'])
                ->map(fn ($s) => [
                    'id' => $s->id,
                    'name' => $s->nama,
                    'nis' => $s->nisn,
                    'class_id' => $s->kelas_id,
                    'class_name' => $s->kelas?->nama ?? '-',
                    'is_yatim' => (bool) $s->status_yatim,
                ]),
            'admins' => Pengguna::where('peran', 'admin')->orderBy('nama')->get(['id', 'nama', 'nama_pengguna', 'email', 'telepon'])
                ->map(fn ($a) => [
                    'id' => $a->id,
                    'name' => $a->nama,
                    'username' => $a->nama_pengguna,
                    'email' => $a->email,
                    'phone' => $a->telepon,
                ]),
        ]);
    }

    public function perbaruiPengaturan(Request $request): RedirectResponse
    {
        $tervalidasi = $request->validate([
            'school_name' => ['required', 'string', 'max:120'],
            'academic_year' => ['required', 'string', 'max:30'],
            'bank_name' => ['required', 'string', 'max:80'],
            'bank_account_no' => ['required', 'string', 'max:50'],
            'bank_account_name' => ['required', 'string', 'max:120'],
        ]);

        $data = [
            'nama_sekolah' => $tervalidasi['school_name'],
            'tahun_ajaran' => $tervalidasi['academic_year'],
            'nama_bank' => $tervalidasi['bank_name'],
            'no_rekening' => $tervalidasi['bank_account_no'],
            'atas_nama_rekening' => $tervalidasi['bank_account_name'],
        ];

        $pengaturan = PengaturanSekolah::saatIni();
        if ($pengaturan) {
            $pengaturan->update($data);
        } else {
            PengaturanSekolah::create($data);
        }

        return back()->with('success', 'Pengaturan sekolah berhasil disimpan.');
    }

    public function simpanAdmin(Request $request): RedirectResponse
    {
        $tervalidasi = $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'nama_pengguna' => ['required', 'string', 'min:3', 'max:50', 'unique:pengguna,nama_pengguna'],
            'email' => ['nullable', 'email', 'max:100', 'unique:pengguna,email'],
            'telepon' => ['nullable', 'string', 'max:20'],
            'kata_sandi' => ['required', 'string', 'min:6'],
        ], [
            'nama.required' => 'Nama lengkap wajib diisi.',
            'nama_pengguna.required' => 'Username wajib diisi.',
            'nama_pengguna.min' => 'Username minimal 3 karakter.',
            'nama_pengguna.unique' => 'Username sudah digunakan.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah digunakan.',
            'kata_sandi.required' => 'Kata sandi wajib diisi.',
            'kata_sandi.min' => 'Kata sandi minimal 6 karakter.',
        ]);

        Pengguna::create([
            'nama' => trim($tervalidasi['nama']),
            'nama_pengguna' => trim($tervalidasi['nama_pengguna']),
            'email' => !empty($tervalidasi['email']) ? trim($tervalidasi['email']) : null,
            'telepon' => !empty($tervalidasi['telepon']) ? trim($tervalidasi['telepon']) : null,
            'peran' => 'admin',
            'kata_sandi' => \Illuminate\Support\Facades\Hash::make($tervalidasi['kata_sandi']),
        ]);

        return back()->with('success', 'Akun admin baru berhasil ditambahkan.');
    }

    public function hapusAdmin(Pengguna $pengguna): RedirectResponse
    {
        if ($pengguna->peran !== 'admin') {
            return back()->withErrors(['admin' => 'Pengguna yang dipilih bukan admin.']);
        }

        if ($pengguna->id === auth()->id()) {
            return back()->withErrors(['admin' => 'Anda tidak dapat menghapus akun Anda sendiri.']);
        }

        if (Pengguna::where('peran', 'admin')->count() <= 1) {
            return back()->withErrors(['admin' => 'Minimal harus ada 1 akun admin.']);
        }

        $pengguna->delete();

        return back()->with('success', 'Akun admin berhasil dihapus.');
    }

    public function orangTua(): View
    {
        $siswaPerWali = Siswa::with('kelas')
            ->whereNotNull('pengguna_wali_id')
            ->orderBy('nama')
            ->get(['id', 'nama', 'nisn', 'kelas_id', 'pengguna_wali_id'])
            ->groupBy('pengguna_wali_id');

        $parents = Pengguna::where('peran', 'parent')
            ->orderBy('nama')
            ->get(['id', 'nama', 'nama_pengguna', 'email', 'telepon'])
            ->map(function ($p) use ($siswaPerWali) {
                $anak = ($siswaPerWali->get($p->id) ?? collect())->map(fn ($s) => [
                    'id' => $s->id,
                    'name' => $s->nama,
                    'nisn' => $s->nisn,
                    'class_name' => $s->kelas?->nama ?? '-',
                ])->values()->all();

                return [
                    'id' => $p->id,
                    'name' => $p->nama,
                    'username' => $p->nama_pengguna,
                    'email' => $p->email,
                    'phone' => $p->telepon,
                    'children' => $anak,
                ];
            });

        return $this->tampilkanAdmin('admin.orang-tua', 'Data Orang Tua', [
            'parents' => $parents,
        ]);
    }

    public function resetPasswordOrangTua(Request $request, Pengguna $pengguna): RedirectResponse
    {
        if ($pengguna->peran !== 'parent') {
            return back()->withErrors(['parent' => 'Pengguna yang dipilih bukan akun orang tua.']);
        }

        $tervalidasi = $request->validate([
            'kata_sandi' => ['required', 'string', 'min:6'],
        ], [
            'kata_sandi.required' => 'Kata sandi baru wajib diisi.',
            'kata_sandi.min' => 'Kata sandi baru minimal 6 karakter.',
        ]);

        $pengguna->update([
            'kata_sandi' => \Illuminate\Support\Facades\Hash::make($tervalidasi['kata_sandi']),
        ]);

        return back()->with('success', "Kata sandi untuk akun {$pengguna->nama} (@{$pengguna->nama_pengguna}) berhasil direset.");
    }

    public function hapusOrangTua(Pengguna $pengguna): RedirectResponse
    {
        if ($pengguna->peran !== 'parent') {
            return back()->withErrors(['parent' => 'Pengguna yang dipilih bukan akun orang tua.']);
        }

        Siswa::where('pengguna_wali_id', $pengguna->id)->update(['pengguna_wali_id' => null]);
        $nama = $pengguna->nama;
        $pengguna->delete();

        return back()->with('success', "Akun orang tua {$nama} berhasil dihapus.");
    }

    public function perbaruiAkun(Request $request): RedirectResponse
    {
        $pengguna = auth()->user();

        $tervalidasi = $request->validate([
            'name' => ['nullable', 'string', 'max:100'],
            'username' => ['required', 'string', 'min:3', 'max:50', 'unique:pengguna,nama_pengguna,' . $pengguna->id],
            'email' => ['nullable', 'email', 'max:100', 'unique:pengguna,email,' . $pengguna->id],
            'password_lama' => ['nullable', 'string'],
            'password_baru' => ['nullable', 'string', 'min:6'],
        ], [
            'username.required' => 'Username wajib diisi.',
            'username.min' => 'Username minimal 3 karakter.',
            'username.unique' => 'Username sudah digunakan.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah digunakan.',
            'password_baru.min' => 'Kata sandi baru minimal 6 karakter.',
        ]);

        $dataUpdate = [
            'nama_pengguna' => trim($tervalidasi['username']),
        ];

        if (!empty($tervalidasi['name'])) {
            $dataUpdate['nama'] = trim($tervalidasi['name']);
        }

        if (!empty($tervalidasi['email'])) {
            $dataUpdate['email'] = trim($tervalidasi['email']);
        }

        if (!empty($tervalidasi['password_baru'])) {
            if ($request->has('password_lama')) {
                if (empty($tervalidasi['password_lama']) || !\Illuminate\Support\Facades\Hash::check($tervalidasi['password_lama'], $pengguna->kata_sandi)) {
                    return back()->withErrors(['password_lama' => 'Kata sandi lama tidak sesuai.']);
                }
                if ($request->has('password_baru_confirmation') && $tervalidasi['password_baru'] !== $request->input('password_baru_confirmation')) {
                    return back()->withErrors(['password_baru' => 'Konfirmasi kata sandi baru tidak cocok.']);
                }
            }
            $dataUpdate['kata_sandi'] = \Illuminate\Support\Facades\Hash::make($tervalidasi['password_baru']);
        }

        $pengguna->update($dataUpdate);

        return back()->with('success', 'Profile admin berhasil diperbarui.');
    }

    public function resetSiswa(): RedirectResponse
    {
        \Illuminate\Support\Facades\DB::statement('TRUNCATE TABLE pembayaran, tagihan, siswa RESTART IDENTITY CASCADE');

        return back()->with('success', 'Seluruh data siswa dan tagihan berhasil direset.');
    }

    public function importSiswa(Request $request): RedirectResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:xlsx,csv,txt'],
        ], [
            'file.required' => 'File wajib dipilih.',
            'file.mimes' => 'Format file harus XLSX atau CSV.',
        ]);

        $file = $request->file('file');
        $rows = [];

        try {
            $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($file->getRealPath());
            $sheet = $spreadsheet->getActiveSheet();
            foreach ($sheet->toArray(null, true, true, false) as $rowData) {
                $cleaned = array_map(fn ($v) => trim((string) ($v ?? '')), $rowData);
                if (array_filter($cleaned, fn ($v) => $v !== '')) {
                    $rows[] = $cleaned;
                }
            }
        } catch (\Throwable $e) {
            return back()->withErrors(['file' => 'Gagal membaca file. Pastikan format XLSX atau CSV valid.']);
        }

        if (count($rows) < 2) {
            return back()->withErrors(['file' => 'File kosong atau hanya berisi header.']);
        }

        // Deteksi baris header (cari kolom NAMA / NAMA SISWA dan KELAS)
        $headerIndex = null;
        $colNis = 0;
        $colNisn = null;
        $colNama = 1;
        $colKelas = 2;
        $colYatim = 3;

        foreach (array_slice($rows, 0, 10) as $idx => $r) {
            $upper = array_map(fn ($v) => strtoupper(trim((string) $v)), $r);
            $foundNama = array_search('NAMA SISWA', $upper, true);
            if ($foundNama === false) {
                $foundNama = array_search('NAMA', $upper, true);
            }
            $foundKelas = array_search('KELAS', $upper, true);

            if ($foundNama !== false && $foundKelas !== false) {
                $headerIndex = $idx;
                $colNama = $foundNama;
                $colKelas = $foundKelas;
                $foundNisn = array_search('NISN', $upper, true);
                $foundNis = array_search('NIS', $upper, true);
                $colNisn = $foundNisn !== false ? $foundNisn : null;
                $colNis = $foundNis !== false ? $foundNis : ($foundNisn !== false ? $foundNisn : 0);
                $foundYatim = array_search('STATUS YATIM', $upper, true);
                if ($foundYatim === false) {
                    $foundYatim = array_search('YATIM', $upper, true);
                }
                $colYatim = $foundYatim !== false ? $foundYatim : null;
                break;
            }
        }

        $dataRows = $headerIndex !== null ? array_slice($rows, $headerIndex + 1) : array_slice($rows, 1);
        $imported = 0;

        $kelasMap = Kelas::all()->mapWithKeys(function ($k) {
            return [strtoupper(str_replace(' ', '', $k->nama)) => $k->id];
        });

        foreach ($dataRows as $row) {
            $nama = preg_replace('/^[\p{Z}\p{C}]+|[\p{Z}\p{C}]+$/u', '', (string) ($row[$colNama] ?? ''));
            $namaKelas = preg_replace('/^[\p{Z}\p{C}]+|[\p{Z}\p{C}]+$/u', '', (string) ($row[$colKelas] ?? ''));

            // Lewati baris sub-header (misal URUT / AYAH / IBU) atau baris kosong
            if ($nama === '' || $namaKelas === '' || strtoupper($nama) === 'NAMA SISWA') {
                continue;
            }

            $nisnVal = $colNisn !== null ? trim((string) ($row[$colNisn] ?? '')) : '';
            $nisVal = trim((string) ($row[$colNis] ?? ''));
            $rawNis = ($nisVal !== '' && $nisVal !== '-' && $nisVal !== '0') ? $nisVal : $nisnVal;
            $nis = ($rawNis !== '' && $rawNis !== '-' && $rawNis !== '0') ? $rawNis : null;

            $keyKelas = strtoupper(str_replace(' ', '', $namaKelas));
            $kelasId = $kelasMap->get($keyKelas);
            if (!$kelasId) {
                continue;
            }

            $yatimRaw = $colYatim !== null ? strtolower(trim((string) ($row[$colYatim] ?? ''))) : '';
            $isYatim = in_array($yatimRaw, ['ya', 'yes', '1', 'true', 'yatim', 'bebas bayar'], true);

            if ($nis !== null) {
                Siswa::updateOrCreate(
                    ['nisn' => $nis],
                    [
                        'nama' => $nama,
                        'kelas_id' => $kelasId,
                        'status_yatim' => $isYatim,
                    ]
                );
            } else {
                Siswa::updateOrCreate(
                    ['nama' => $nama, 'kelas_id' => $kelasId],
                    [
                        'nisn' => null,
                        'status_yatim' => $isYatim,
                    ]
                );
            }
            $imported++;
        }

        return back()->with('success', "{$imported} data siswa berhasil diimport.");
    }

    public function terbitkanTagihan(Request $request, LayananTagihan $layananTagihan): RedirectResponse
    {
        $tervalidasi = $request->validate([
            'category_id' => ['required', 'exists:kategori_tagihan,id'],
            'month' => ['nullable', 'integer', 'min:1', 'max:12'],
            'year' => ['required', 'integer', 'min:2024', 'max:2035'],
            'amount' => ['required', 'numeric', 'min:0'],
            'due_date' => ['nullable', 'date'],
            'target_type' => ['nullable', 'string', 'in:all,class'],
            'class_id' => ['nullable', 'exists:kelas,id'],
            'student_ids' => ['nullable', 'array'],
            'student_ids.*' => ['integer', 'exists:siswa,id'],
        ]);

        $kategori = KategoriTagihan::findOrFail($tervalidasi['category_id']);

        if (!empty($tervalidasi['student_ids'])) {
            $daftarIdSiswa = Siswa::whereIn('id', $tervalidasi['student_ids'])
                ->where('status_yatim', false)
                ->pluck('id')
                ->all();
        } elseif (($tervalidasi['target_type'] ?? 'all') === 'class' && !empty($tervalidasi['class_id'])) {
            $daftarIdSiswa = Siswa::where('kelas_id', $tervalidasi['class_id'])
                ->where('status_yatim', false)
                ->pluck('id')
                ->all();
        } else {
            $daftarIdSiswa = Siswa::where('status_yatim', false)->pluck('id')->all();
        }

        $jatuhTempo = !empty($tervalidasi['due_date'])
            ? $tervalidasi['due_date']
            : now()->endOfMonth()->toDateString();

        $hasil = $layananTagihan->terbitkanTagihan(
            $kategori->id,
            isset($tervalidasi['month']) && $tervalidasi['month'] !== '' ? (int) $tervalidasi['month'] : null,
            (int) $tervalidasi['year'],
            (float) $tervalidasi['amount'],
            $jatuhTempo,
            $daftarIdSiswa,
            (int) Auth::id()
        );

        return back()->with('success', "Berhasil menerbitkan {$hasil['dibuat']} tagihan {$kategori->nama}.");
    }

    public function eksporCsv(Request $request): StreamedResponse
    {
        $tipe = $request->query('type', 'bills');
        $namaFile = "smartfalah-{$tipe}-" . now()->format('Ymd-His') . '.xlsx';

        $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle(ucfirst($tipe));

        $rows = [];
        $currencyCols = [];
        $textCols = [];

        if ($tipe === 'students') {
            $headers = ['NISN', 'Nama Siswa', 'Kelas', 'Status', 'Total Tagihan', 'Terbayar', 'Sisa'];
            $textCols = ['A'];
            $currencyCols = ['E', 'F', 'G'];
            Siswa::with(['kelas', 'daftarTagihan'])->orderBy('nama')->get()->each(function (Siswa $s) use (&$rows) {
                $total = (float) $s->daftarTagihan->sum('nominal');
                $terbayar = (float) $s->daftarTagihan->where('status', 'paid')->sum('nominal');
                $statusLabel = $s->status_yatim ? 'Bebas Bayar' : ($total > 0 && $terbayar >= $total ? 'Lunas' : ($terbayar > 0 ? 'Sebagian' : 'Belum Bayar'));
                $rows[] = [$s->nisn, $s->nama, $s->kelas?->nama ?? '-', $statusLabel, $total, $terbayar, $s->status_yatim ? 0 : max(0, $total - $terbayar)];
            });
        } elseif ($tipe === 'payments') {
            $headers = ['Tanggal', 'Nama Siswa', 'Kelas', 'Jenis', 'Periode', 'Metode', 'Nominal', 'Status'];
            $currencyCols = ['G'];
            Pembayaran::with(['siswa.kelas', 'tagihan.kategori'])->latest('tanggal_bayar')->get()->each(function (Pembayaran $p) use (&$rows) {
                $rows[] = [
                    $p->tanggal_bayar?->format('Y-m-d'),
                    $p->siswa?->nama ?? '-',
                    $p->siswa?->kelas?->nama ?? '-',
                    $p->tagihan?->kategori?->nama ?? '-',
                    $p->tagihan?->label_periode ?? '-',
                    $p->label_metode,
                    (float) $p->jumlah_bayar,
                    $p->label_status,
                ];
            });
        } elseif ($tipe === 'rekap') {
            $headers = ['Kelas', 'Total Siswa', 'Lunas', 'Bebas Bayar', 'Sebagian', 'Belum Bayar', 'Progress (%)'];
            Kelas::with(['daftarSiswa.daftarTagihan'])->orderBy('nama')->get()->each(function (Kelas $k) use (&$rows) {
                $total = $k->daftarSiswa->count();
                $lunas = 0;
                $bebas = 0;
                $sebagian = 0;
                $belum = 0;
                foreach ($k->daftarSiswa as $s) {
                    if ($s->status_yatim) {
                        $bebas++;
                        continue;
                    }
                    $t = (float) $s->daftarTagihan->sum('nominal');
                    $p = (float) $s->daftarTagihan->where('status', 'paid')->sum('nominal');
                    if ($t > 0 && $p >= $t) {
                        $lunas++;
                    } elseif ($p > 0) {
                        $sebagian++;
                    } else {
                        $belum++;
                    }
                }
                $persen = $total > 0 ? round((($lunas + $bebas) / $total) * 100) : 0;
                $rows[] = ['Kelas ' . $k->nama, $total, $lunas, $bebas, $sebagian, $belum, $persen . '%'];
            });
        } else {
            $headers = ['NISN', 'Nama Siswa', 'Kelas', 'Jenis Tagihan', 'Periode', 'Nominal', 'Jatuh Tempo', 'Status'];
            $textCols = ['A'];
            $currencyCols = ['F'];
            Tagihan::with(['siswa.kelas', 'kategori'])->orderByDesc('tahun')->orderByDesc('bulan')->get()->each(function (Tagihan $t) use (&$rows) {
                $rows[] = [
                    $t->siswa?->nisn ?? '-',
                    $t->siswa?->nama ?? '-',
                    $t->siswa?->kelas?->nama ?? '-',
                    $t->kategori?->nama ?? '-',
                    $t->label_periode,
                    (float) $t->nominal,
                    $t->jatuh_tempo?->format('Y-m-d') ?? '-',
                    $t->label_status,
                ];
            });
        }

        $sheet->fromArray($headers, null, 'A1');
        if (!empty($rows)) {
            $sheet->fromArray($rows, null, 'A2');
        }

        $lastCol = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex(count($headers));
        $lastRow = count($rows) + 1;

        $sheet->getStyle("A1:{$lastCol}1")->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => '065F46']],
            'fill' => [
                'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                'startColor' => ['rgb' => 'D1FAE5'],
            ],
            'alignment' => ['vertical' => \PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER],
        ]);
        $sheet->getRowDimension(1)->setRowHeight(24);

        $sheet->getStyle("A1:{$lastCol}{$lastRow}")->applyFromArray([
            'borders' => [
                'allBorders' => [
                    'borderStyle' => \PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN,
                    'color' => ['rgb' => 'D1D5DB'],
                ],
            ],
        ]);

        foreach ($textCols as $col) {
            for ($r = 2; $r <= $lastRow; $r++) {
                $sheet->setCellValueExplicit("{$col}{$r}", (string) $sheet->getCell("{$col}{$r}")->getValue(), \PhpOffice\PhpSpreadsheet\Cell\DataType::TYPE_STRING);
            }
        }
        foreach ($currencyCols as $col) {
            $sheet->getStyle("{$col}2:{$col}{$lastRow}")->getNumberFormat()->setFormatCode('#,##0');
        }

        for ($c = 1; $c <= count($headers); $c++) {
            $colLetter = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($c);
            $sheet->getColumnDimension($colLetter)->setAutoSize(true);
        }

        $writer = new \PhpOffice\PhpSpreadsheet\Writer\Xlsx($spreadsheet);

        return response()->streamDownload(function () use ($writer) {
            $writer->save('php://output');
        }, $namaFile, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }
}
