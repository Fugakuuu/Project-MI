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

    $mappedBills = collect($bills instanceof \Illuminate\Pagination\LengthAwarePaginator ? $bills->items() : $bills)
        ->map(function ($bill) {
            $blocking = $bill->dapatkanTagihanPenghalang();
            $canUpload = in_array($bill->status, ['unpaid', 'rejected']) && !$blocking;
            return [
                'id' => $bill->id,
                'category_name' => $bill->kategori->nama,
                'month' => $bill->bulan,
                'period_label' => $bill->label_periode,
                'amount' => (float) $bill->nominal,
                'status' => $bill->status,
                'status_label' => $bill->label_status,
                'due_date_short' => $bill->jatuh_tempo ? $bill->jatuh_tempo->format('d M Y') : '-',
                'due_date_label' => $bill->jatuh_tempo ? 'Jatuh tempo ' . $bill->jatuh_tempo->format('d M Y') : 'Tagihan tahun ' . $bill->tahun,
                'blocking_period' => $blocking?->label_periode,
                'rejection_reason' => $bill->pembayaranTerakhir?->alasan_penolakan,
                'can_upload' => $canUpload,
            ];
        })->values();

    $pagination = $bills instanceof \Illuminate\Pagination\LengthAwarePaginator ? [
        'total' => $bills->total(),
        'from' => $bills->firstItem() ?? 0,
        'to' => $bills->lastItem() ?? 0,
        'current_page' => $bills->currentPage(),
        'last_page' => $bills->lastPage(),
        'prev_url' => $bills->withQueryString()->previousPageUrl(),
        'next_url' => $bills->withQueryString()->nextPageUrl(),
    ] : null;
@endphp

@include('layouts.react', [
    'title' => 'Tagihan & Pembayaran — SMARTFALAH',
    'page' => 'pembayaran',
    'props' => [
        'user' => [
            'name' => $user->nama,
            'username' => $user->nama_pengguna,
            'phone' => $user->telepon,
        ],
        'students' => $mappedStudents,
        'activeStudent' => $mappedActive,
        'bills' => $mappedBills,
        'pagination' => $pagination,
        'setting' => [
            'bank_name' => $setting?->nama_bank,
            'bank_account_no' => $setting?->no_rekening,
            'bank_account_name' => $setting?->atas_nama_rekening,
        ],
        'success' => session('success'),
        'errors' => $errors->all(),
    ],
])
