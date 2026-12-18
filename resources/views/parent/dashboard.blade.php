@php
    $user = auth()->user();
    $mappedStudents = $students->map(fn ($s) => [
        'id' => $s->id,
        'name' => $s->nama,
        'nisn' => $s->nisn,
        'is_yatim' => (bool) $s->status_yatim,
        'class_name' => $s->kelas?->nama,
    ])->values();

    $mappedActive = $activeStudent ? [
        'id' => $activeStudent->id,
        'name' => $activeStudent->nama,
        'nisn' => $activeStudent->nisn,
        'is_yatim' => (bool) $activeStudent->status_yatim,
        'class_name' => $activeStudent->kelas?->nama,
    ] : null;

    $recentBills = $bills->take(5)->map(function ($bill) {
        $blocking = $bill->dapatkanTagihanPenghalang();
        return [
            'id' => $bill->id,
            'category_name' => $bill->kategori->nama,
            'month' => $bill->bulan,
            'period_label' => $bill->label_periode,
            'amount' => (float) $bill->nominal,
            'status' => $bill->status,
            'status_label' => $bill->label_status,
            'due_date_label' => $bill->jatuh_tempo ? 'Jatuh tempo ' . $bill->jatuh_tempo->format('d M Y') : 'Tagihan tahun ' . $bill->tahun,
            'blocking_period' => $blocking?->label_periode,
        ];
    })->values();
@endphp

@include('layouts.react', [
    'title' => 'Beranda — SMARTFALAH',
    'page' => 'dashboard',
    'props' => [
        'user' => [
            'name' => $user->nama,
            'username' => $user->nama_pengguna,
            'phone' => $user->telepon,
        ],
        'students' => $mappedStudents,
        'activeStudent' => $mappedActive,
        'needsPasswordSetup' => $needsPasswordSetup ?? false,
        'stats' => [
            'total' => (float) ($stats['total'] ?? 0),
            'paid' => (float) ($stats['paid'] ?? 0),
            'unpaid' => (float) ($stats['unpaid'] ?? 0),
            'pending' => (float) ($stats['pending'] ?? 0),
        ],
        'recentBills' => $recentBills,
        'setting' => [
            'academic_year' => $setting?->tahun_ajaran,
            'bank_name' => $setting?->nama_bank,
            'bank_account_no' => $setting?->no_rekening,
            'bank_account_name' => $setting?->atas_nama_rekening,
        ],
        'success' => session('success'),
        'errors' => $errors->all(),
    ],
])
