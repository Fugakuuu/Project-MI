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

    $mappedPayments = collect($payments instanceof \Illuminate\Pagination\LengthAwarePaginator ? $payments->items() : $payments)
        ->map(function ($payment) {
            return [
                'id' => $payment->id,
                'bill_label' => $payment->tagihan->kategori->nama . ($payment->tagihan->bulan ? ' · ' . $payment->tagihan->label_periode : ''),
                'payment_date_label' => $payment->tanggal_bayar?->format('d M Y') ?? '-',
                'method_label' => $payment->label_metode,
                'amount_paid' => (float) $payment->jumlah_bayar,
                'status' => $payment->status,
                'status_label' => $payment->label_status,
                'rejection_reason' => $payment->alasan_penolakan,
                'proof_url' => $payment->bukti_transfer ? asset('storage/' . $payment->bukti_transfer) : null,
            ];
        })->values();

    $pagination = $payments instanceof \Illuminate\Pagination\LengthAwarePaginator ? [
        'total' => $payments->total(),
        'current_page' => $payments->currentPage(),
        'last_page' => $payments->lastPage(),
        'prev_url' => $payments->withQueryString()->previousPageUrl(),
        'next_url' => $payments->withQueryString()->nextPageUrl(),
    ] : null;
@endphp

@include('layouts.react', [
    'title' => 'Riwayat Pembayaran — SMARTFALAH',
    'page' => 'riwayat',
    'props' => [
        'user' => [
            'name' => $user->nama,
            'username' => $user->nama_pengguna,
            'phone' => $user->telepon,
        ],
        'students' => $mappedStudents,
        'activeStudent' => $mappedActive,
        'payments' => $mappedPayments,
        'pagination' => $pagination,
    ],
])
