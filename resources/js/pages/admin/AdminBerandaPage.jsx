import React from 'react';
import { RollingNumber, StaggerContainer, StaggerItem } from '@/components/ui/motion';
import {
    Users,
    CheckCircle2,
    Clock,
    Wallet,
    ArrowRight,
    FileSpreadsheet,
    ClipboardList,
    Banknote,
    Landmark,
} from 'lucide-react';
import { AdminLayout } from '@/components/AdminLayout';
import { BannerSlider } from '@/components/BannerSlider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatRupiah } from '@/lib/format';

export function AdminBerandaPage({
    user,
    setting,
    kpi = {},
    keuanganSummary = {},
    rekapPerKelas = [],
    success,
    errors,
    csrfToken,
}) {
    const kpiCards = [
        {
            label: 'Total Siswa',
            rawValue: kpi.total_siswa ?? 0,
            isCurrency: false,
            sub: 'Siswa aktif terdaftar',
            icon: Users,
            tone: 'bg-blue-50 text-blue-700',
        },
        {
            label: 'Siswa Lunas',
            rawValue: kpi.lunas ?? 0,
            isCurrency: false,
            sub: `${kpi.lunas_pct ?? 0}% dari total siswa`,
            icon: CheckCircle2,
            tone: 'bg-emerald-50 text-emerald-700',
        },
        {
            label: 'Belum Lunas',
            rawValue: kpi.belum_lunas ?? 0,
            isCurrency: false,
            sub: `${kpi.belum_pct ?? 0}% perlu tindak lanjut`,
            icon: Clock,
            tone: 'bg-amber-50 text-amber-700',
        },
        {
            label: 'Total Penerimaan',
            rawValue: kpi.total_penerimaan ?? 0,
            isCurrency: true,
            sub: 'Pembayaran terverifikasi',
            icon: Wallet,
            tone: 'bg-primary/10 text-primary',
        },
    ];

    return (
        <AdminLayout
            currentPage="admin.beranda"
            pageTitle="Beranda"
            user={user}
            setting={setting}
            success={success}
            errors={errors}
            csrfToken={csrfToken}
        >
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                        Selamat Datang, Admin TU!
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-muted-foreground sm:text-sm">
                        Kelola pembayaran sekolah dengan lebih mudah, aman, dan transparan.
                    </p>
                </div>
                <BannerSlider
                    images={[
                        '/images/banners/admin1.webp',
                        '/images/banners/admin2.webp',
                    ]}
                />
                {/* KPI Cards */}
                <StaggerContainer className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {kpiCards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <StaggerItem key={card.label}>
                                <Card className="border-black/5 shadow-sm transition-shadow hover:shadow-md">
                                    <CardContent className="flex items-center justify-between gap-3 p-5">
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold text-muted-foreground">{card.label}</p>
                                            <p className="mt-1 truncate text-xl font-extrabold text-foreground sm:text-2xl">
                                                <RollingNumber
                                                    value={card.rawValue}
                                                    formatter={card.isCurrency ? formatRupiah : (v) => Math.round(v).toLocaleString('id-ID')}
                                                />
                                            </p>
                                            <p className="mt-1 text-[11px] font-medium text-muted-foreground">{card.sub}</p>
                                        </div>
                                        <div className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${card.tone}`}>
                                            <Icon className="size-5" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </StaggerItem>
                        );
                    })}
                </StaggerContainer>

                {/* Laporan Keuangan Summary */}
                <Card className="border-black/5 shadow-sm">
                    <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-base font-extrabold">
                                <FileSpreadsheet className="size-4 text-primary" />
                                Ringkasan Laporan Keuangan
                            </CardTitle>
                            <CardDescription>
                                Rincian pemasukan terverifikasi berdasarkan metode pembayaran.
                            </CardDescription>
                        </div>
                        <Button asChild variant="outline" size="sm" className="w-fit rounded-xl">
                            <a href="/admin/laporan/rekap" className="flex items-center gap-1.5">
                                <span>Lihat Rekap Pembayaran</span>
                                <ArrowRight className="size-3.5" />
                            </a>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="rounded-2xl border border-black/5 bg-muted/30 p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                                    <Banknote className="size-4 text-emerald-600" />
                                    <span>Pembayaran Tunai</span>
                                </div>
                                <p className="mt-2 text-lg font-extrabold text-foreground">
                                    {formatRupiah(keuanganSummary.tunai ?? 0)}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-black/5 bg-muted/30 p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                                    <Landmark className="size-4 text-blue-600" />
                                    <span>Transfer Bank</span>
                                </div>
                                <p className="mt-2 text-lg font-extrabold text-foreground">
                                    {formatRupiah(keuanganSummary.transfer ?? 0)}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                                    <Wallet className="size-4" />
                                    <span>Total Pemasukan</span>
                                </div>
                                <p className="mt-2 text-lg font-extrabold text-primary">
                                    {formatRupiah(keuanganSummary.total_pemasukan ?? 0)}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

            </div>
        </AdminLayout>
    );
}
