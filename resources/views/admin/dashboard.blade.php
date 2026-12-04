@extends('filament-panels::page')

@section('content')
<div class="space-y-6">
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span class="inline-flex rounded-xl bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-700">Pemasukan Bulan Ini</span>
            <strong class="mt-5 block text-2xl font-extrabold">Rp{{ number_format($monthlyIncome,0,',','.') }}</strong>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span class="inline-flex rounded-xl bg-sky-50 px-3 py-2 text-xs font-extrabold text-sky-700">Siswa Lunas Bulan Ini</span>
            <strong class="mt-5 block text-2xl font-extrabold">{{ $paidStudentCount }} / {{ $studentCount }}</strong>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span class="inline-flex rounded-xl bg-amber-50 px-3 py-2 text-xs font-extrabold text-amber-700">Belum Lunas</span>
            <strong class="mt-5 block text-2xl font-extrabold">{{ max($studentCount-$paidStudentCount,0) }} Siswa</strong>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span class="inline-flex rounded-xl bg-red-50 px-3 py-2 text-xs font-extrabold text-red-700">Total Tunggakan</span>
            <strong class="mt-5 block text-2xl font-extrabold">Rp{{ number_format($totalArrears,0,',','.') }}</strong>
        </div>
    </div>

    <div class="grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="font-extrabold">Kelancaran SPP Per Kelas</h2>
            <p class="mb-6 mt-1 text-xs text-slate-400">Status pelunasan bulan ini</p>
            <div class="space-y-5">
                @foreach($classProgress as $class)
                    <div>
                        <div class="mb-2 flex justify-between text-xs font-bold">
                            <span>Kelas {{ $class['name'] }}</span>
                            <span>{{ $class['percentage'] }}%</span>
                        </div>
                        <div class="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div class="h-full rounded-full bg-[#0e5a36] transition-all duration-700" style="width:{{ $class['percentage'] }}%"></div>
                        </div>
                    </div>
                @endforeach
            </div>
        </section>
        <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="font-extrabold">Akses Cepat</h2>
            <div class="mt-5 grid gap-3">
                <a class="rounded-xl bg-[#0e5a36] px-4 py-3 text-center text-sm font-bold text-white" href="/admin/payments">Kelola Pembayaran</a>
                <a class="rounded-xl bg-emerald-50 px-4 py-3 text-center text-sm font-bold text-[#0e5a36]" href="/admin/bills">Kelola Tagihan</a>
            </div>
        </section>
    </div>

    <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 class="mb-5 font-extrabold">Transaksi Terbaru</h2>
        <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
                <thead class="border-b text-xs text-slate-400">
                    <tr>
                        <th class="p-3">Tanggal</th>
                        <th class="p-3">Siswa</th>
                        <th class="p-3">Tagihan</th>
                        <th class="p-3">Nominal</th>
                        <th class="p-3">Status</th>
                    </tr>
                </thead>
                <tbody class="divide-y">
                    @forelse($recentPayments as $payment)
                        <tr>
                            <td class="p-3">{{ $payment->payment_date?->format('d M Y') }}</td>
                            <td class="p-3 font-bold">{{ $payment->student->name }}</td>
                            <td class="p-3">{{ $payment->bill->category->name }}</td>
                            <td class="p-3 font-bold text-[#0e5a36]">Rp{{ number_format($payment->amount_paid,0,',','.') }}</td>
                            <td class="p-3">{{ $payment->status_label }}</td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="5" class="p-8 text-center text-slate-400">Belum ada transaksi.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </section>
</div>
@endsection