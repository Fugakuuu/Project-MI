import React from 'react';
import { motion } from 'framer-motion';
import { RollingNumber, SPRING_SMOOTH, StaggerContainer, StaggerItem } from '@/components/ui/motion';
import { Download } from 'lucide-react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';

export function AdminLaporanKeuanganPage({
    user,
    year,
    years = [],
    kpi = {},
    chartData = [],
    statusBreakdown = {},
    success,
    errors,
    csrfToken,
}) {
    const maxVal = Math.max(1, ...chartData.map((d) => d.total));
    const totalBills =
        (statusBreakdown.lunas || 0) +
        (statusBreakdown.menunggu || 0) +
        (statusBreakdown.belum || 0);

    const lunasDeg = totalBills ? Math.round(((statusBreakdown.lunas || 0) / totalBills) * 360) : 0;
    const menungguDeg = totalBills
        ? Math.round(((statusBreakdown.menunggu || 0) / totalBills) * 360)
        : 0;

    return (
        <AdminLayout
            currentPage="admin.laporan-keuangan"
            user={user}
            csrfToken={csrfToken}
            success={success}
            errors={errors}
        >
            {/* Top Sub-Tab Switcher */}
            <div className="mb-5 inline-flex rounded-xl border bg-white p-1 shadow-xs">
                <a
                    href="/admin/laporan/keuangan"
                    className="rounded-lg bg-[#E8F5E9] px-4 py-2 text-xs font-extrabold text-primary"
                >
                    Laporan Keuangan
                </a>
                <a
                    href="/admin/laporan/rekap"
                    className="rounded-lg px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground"
                >
                    Rekap Pembayaran
                </a>
            </div>

            {/* Year Selector */}
            <div className="mb-6 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-muted-foreground">Pilih Tahun:</span>
                {years.map((y) => (
                    <a
                        key={y}
                        href={`/admin/laporan/keuangan?tahun=${y}`}
                        className={cn(
                            'rounded-lg border px-3.5 py-1.5 text-xs font-extrabold transition-colors',
                            Number(y) === Number(year)
                                ? 'border-primary bg-primary text-white'
                                : 'bg-white text-muted-foreground hover:bg-muted'
                        )}
                    >
                        {y}
                    </a>
                ))}
            </div>

            {/* 3 KPI Cards */}
            <StaggerContainer className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StaggerItem>
                    <Card>
                        <CardContent className="p-5">
                            <p className="text-xs font-bold text-muted-foreground">
                                Total Pemasukan {year}
                            </p>
                            <p className="mt-2 text-2xl font-extrabold text-primary">
                                <RollingNumber value={kpi.total_pemasukan} formatter={formatRupiah} />
                            </p>
                        </CardContent>
                    </Card>
                </StaggerItem>
                <StaggerItem>
                    <Card>
                        <CardContent className="p-5">
                            <p className="text-xs font-bold text-muted-foreground">
                                Rata-rata / Bulan Aktif
                            </p>
                            <p className="mt-2 text-2xl font-extrabold text-foreground">
                                <RollingNumber value={kpi.rata_rata} formatter={formatRupiah} />
                            </p>
                        </CardContent>
                    </Card>
                </StaggerItem>
                <StaggerItem>
                    <Card>
                        <CardContent className="p-5">
                            <p className="text-xs font-bold text-muted-foreground">Bulan Terbaik</p>
                            <p className="mt-2 text-xl font-extrabold text-foreground">
                                {kpi.bulan_terbaik || '-'}
                            </p>
                        </CardContent>
                    </Card>
                </StaggerItem>
            </StaggerContainer>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-8">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-base">Grafik Pemasukan {year}</CardTitle>
                        <Button asChild variant="outline" size="sm">
                            <a href="/admin/export?type=payments">
                                <Download className="size-3.5" />
                                <span>Export</span>
                            </a>
                        </Button>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <div className="flex h-56 items-end gap-2 border-b pb-2">
                            {chartData.map((d) => {
                                const heightPct = d.total > 0 ? Math.max(8, (d.total / maxVal) * 100) : 0;
                                return (
                                    <div
                                        key={d.month}
                                        className="flex flex-1 flex-col items-center justify-end gap-1.5"
                                        title={`${d.month}: ${formatRupiah(d.total)}`}
                                    >
                                        <div className="flex h-44 w-full items-end justify-center">
                                            <motion.div
                                                initial={{ height: 0 }}
                                                animate={{ height: `${heightPct}%` }}
                                                transition={SPRING_SMOOTH}
                                                className="w-full max-w-[30px] rounded-t-md bg-primary"
                                            />
                                        </div>
                                        <span className="text-[11px] font-bold text-muted-foreground">
                                            {d.month}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-4">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Status Pembayaran</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center gap-5 pt-4">
                        <div
                            className="size-40 rounded-full border-4 border-white shadow-sm"
                            style={{
                                background: totalBills
                                    ? `conic-gradient(#025637 0deg ${lunasDeg}deg, #F59E0B ${lunasDeg}deg ${lunasDeg + menungguDeg}deg, #EF4444 ${lunasDeg + menungguDeg}deg 360deg)`
                                    : '#E5E7EB',
                            }}
                        />
                        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold">
                            <span className="flex items-center gap-1.5">
                                <span className="size-2.5 rounded-full bg-red-500" />
                                Belum ({statusBreakdown.belum ?? 0})
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="size-2.5 rounded-full bg-primary" />
                                Lunas ({statusBreakdown.lunas ?? 0})
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="size-2.5 rounded-full bg-amber-500" />
                                Menunggu ({statusBreakdown.menunggu ?? 0})
                            </span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
