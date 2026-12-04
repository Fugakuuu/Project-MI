<x-filament-widgets::widget>
    <div class="sf-dashboard">
        <section class="sf-kpi-grid" aria-label="Ringkasan administrasi">
            <article class="sf-kpi-card">
                <div class="sf-kpi-top"><span class="sf-kpi-label">Pemasukan Bulan {{ $monthName }} {{ $year }}</span><span class="sf-kpi-icon hijau"><x-heroicon-o-credit-card class="h-5 w-5" /></span></div>
                <strong class="sf-kpi-value">Rp{{ number_format((float) $monthlyIncome, 0, ',', '.') }}</strong>
                <span class="sf-kpi-foot">Akumulasi transaksi masuk bulan ini</span>
            </article>
            <article class="sf-kpi-card">
                <div class="sf-kpi-top"><span class="sf-kpi-label">Siswa Lunas Bulan Ini</span><span class="sf-kpi-icon biru"><x-heroicon-o-check-circle class="h-5 w-5" /></span></div>
                <strong class="sf-kpi-value">{{ $paidStudentCount }} / {{ $studentCount }}</strong>
                <span class="sf-kpi-foot">{{ $studentCount ? round(($paidStudentCount / $studentCount) * 100) : 0 }}% siswa telah melunasi SPP</span>
            </article>
            <article class="sf-kpi-card">
                <div class="sf-kpi-top"><span class="sf-kpi-label">Belum Lunas Bulan Ini</span><span class="sf-kpi-icon amber"><x-heroicon-o-clock class="h-5 w-5" /></span></div>
                <strong class="sf-kpi-value">{{ max($studentCount - $paidStudentCount, 0) }} Siswa</strong>
                <span class="sf-kpi-foot">Perlu konfirmasi atau pengingat wali murid</span>
            </article>
            <article class="sf-kpi-card">
                <div class="sf-kpi-top"><span class="sf-kpi-label">Total Tunggakan Aktif</span><span class="sf-kpi-icon merah"><x-heroicon-o-exclamation-triangle class="h-5 w-5" /></span></div>
                <strong class="sf-kpi-value">Rp{{ number_format((float) $totalArrears, 0, ',', '.') }}</strong>
                <span class="sf-kpi-foot">Akumulasi tagihan belum lunas</span>
            </article>
        </section>

        <section class="sf-grid-2">
            <article class="sf-panel">
                <div class="sf-panel-header">
                    <div><h2 class="sf-panel-title">Realisasi Penerimaan SPP Tahun Ajaran 2026/2027</h2><p class="sf-panel-sub">Distribusi SPP lunas per bulan</p></div>
                    <a href="{{ \App\Filament\Resources\PaymentResource::getUrl('create') }}" class="sf-btn sf-btn-primary sf-btn-sm">+ Catat Pembayaran</a>
                </div>
                <div class="sf-chart-bars" aria-label="Grafik penerimaan SPP per bulan">
                    @foreach(\App\Models\Bill::MONTHS as $monthNumber => $monthLabel)
                        @php($total = (float) ($monthlyBills[$monthNumber] ?? 0))
                        @php($height = $total ? max(10, round(($total / $largestMonthlyBill) * 100)) : 4)
                        <div class="sf-chart-col" title="{{ $monthLabel }}: Rp{{ number_format($total, 0, ',', '.') }}">
                            <div class="sf-chart-track"><div class="sf-chart-fill" style="height: {{ $height }}%; opacity: {{ $monthNumber <= $month ? 1 : .35 }}"></div></div>
                            <span class="sf-chart-label">{{ mb_substr($monthLabel, 0, 3) }}</span>
                        </div>
                    @endforeach
                </div>
            </article>

            <article class="sf-panel">
                <div class="sf-panel-header">
                    <div><h2 class="sf-panel-title">Kelancaran SPP Per Kelas</h2><p class="sf-panel-sub">Status pelunasan bulan {{ $monthName }} {{ $year }}</p></div>
                    <a href="{{ \App\Filament\Resources\BillResource::getUrl('index', ['tableFilters[status][value]' => 'unpaid']) }}" class="sf-btn sf-btn-secondary sf-btn-sm">Cek Tunggakan</a>
                </div>
                <div class="sf-progress-list">
                    @forelse($classProgress as $class)
                        <div>
                            <div class="sf-progress-head"><span>Kelas {{ $class['name'] }}</span><span>{{ $class['paid'] }}/{{ $class['total'] }} Lunas ({{ $class['percentage'] }}%)</span></div>
                            <div class="sf-progress-track"><div class="sf-progress-fill" style="width: {{ $class['percentage'] }}%"></div></div>
                        </div>
                    @empty
                        <p class="sf-empty">Belum ada kelas atau siswa.</p>
                    @endforelse
                </div>
            </article>
        </section>

        <section class="sf-panel">
            <div class="sf-panel-header">
                <div><h2 class="sf-panel-title">Transaksi Pembayaran Terbaru</h2><p class="sf-panel-sub">Pembayaran terbaru dari wali murid dan loket TU.</p></div>
                <a href="{{ \App\Filament\Resources\PaymentResource::getUrl('index') }}" class="sf-btn sf-btn-outline sf-btn-sm">Lihat Semua Riwayat</a>
            </div>
            <div class="sf-table-wrap">
                <table class="sf-table">
                    <thead><tr><th>Tanggal</th><th>Nama Siswa</th><th>Kelas</th><th>Tagihan</th><th>Metode</th><th>Nominal</th><th>Status</th></tr></thead>
                    <tbody>
                        @forelse($recentPayments as $payment)
                            <tr>
                                <td>{{ $payment->payment_date?->format('d M Y') }}</td>
                                <td><strong>{{ $payment->student->name }}</strong></td>
                                <td><span class="sf-badge sf-badge-info">Kelas {{ $payment->student->classRoom?->name ?? '-' }}</span></td>
                                <td>{{ $payment->bill->category->name }} · {{ $payment->bill->period_label }}</td>
                                <td>{{ $payment->method_label }}</td>
                                <td><strong class="text-[#0e5a36]">Rp{{ number_format((float) $payment->amount_paid, 0, ',', '.') }}</strong></td>
                                <td><span class="sf-badge {{ $payment->status === 'approved' ? 'sf-badge-paid' : ($payment->status === 'rejected' ? 'sf-badge-unpaid' : 'sf-badge-pending') }}">{{ $payment->status_label }}</span></td>
                            </tr>
                        @empty
                            <tr><td colspan="7" class="sf-empty">Belum ada transaksi pembayaran.</td></tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</x-filament-widgets::widget>
