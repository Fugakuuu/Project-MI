import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Users,
    CheckCircle2,
    Clock,
    Wallet,
    Download,
    Search,
    Eye,
    FileText,
} from 'lucide-react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatRupiah, getBillStatusVariant } from '@/lib/format';

export function AdminBerandaPage({
    user,
    setting,
    kpi = {},
    rows: initialRows = [],
    pagination: initialPagination = {},
    filters = {},
    classes = [],
    categories = [],
    success,
    errors,
    csrfToken,
}) {
    const [detailRow, setDetailRow] = useState(null);
    const [rows, setRows] = useState(initialRows);
    const [pagination, setPagination] = useState(initialPagination);
    const [search, setSearch] = useState(filters.q || '');
    const [kelas, setKelas] = useState(filters.kelas || '');
    const [jenis, setJenis] = useState(filters.jenis || '');
    const [status, setStatus] = useState(filters.status || '');
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            const params = new URLSearchParams();
            if (search.trim()) params.set('q', search.trim());
            if (kelas) params.set('kelas', kelas);
            if (jenis) params.set('jenis', jenis);
            if (status) params.set('status', status);

            const queryString = params.toString();
            const url = queryString ? `/admin?${queryString}` : '/admin';

            try {
                const res = await fetch(url, {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });
                if (res.ok) {
                    const data = await res.json();
                    setRows(data.rows || []);
                    setPagination(data.pagination || {});
                }
            } catch (e) {
                if (e.name !== 'AbortError') console.error(e);
            }
        }, 180);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [search, kelas, jenis, status]);

    const visibleRows = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return rows;
        return rows.filter(
            (r) =>
                r.student_name.toLowerCase().includes(q) ||
                String(r.nisn).toLowerCase().includes(q)
        );
    }, [rows, search]);

    return (
        <AdminLayout
            currentPage="admin.beranda"
            user={user}
            csrfToken={csrfToken}
            success={success}
            errors={errors}
        >
            <div className="mb-6">
                <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                    Selamat Datang, Admin!
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Kelola pembayaran sekolah dengan lebih mudah, aman, dan transparan.
                </p>
            </div>

            {/* 4 KPI Cards */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card className="relative overflow-hidden">
                    <CardContent className="flex items-center gap-4 p-5">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-primary">
                            <Users className="size-5" />
                        </span>
                        <div>
                            <p className="text-xs font-bold text-muted-foreground">Total Siswa</p>
                            <p className="text-2xl font-extrabold text-foreground">
                                {kpi.total_siswa ?? 0}
                            </p>
                            <p className="text-[11px] font-medium text-muted-foreground">
                                Siswa aktif
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden">
                    <CardContent className="flex items-center gap-4 p-5">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <CheckCircle2 className="size-5" />
                        </span>
                        <div>
                            <p className="text-xs font-bold text-muted-foreground">Lunas</p>
                            <p className="text-2xl font-extrabold text-foreground">
                                {kpi.lunas ?? 0}
                            </p>
                            <p className="text-[11px] font-semibold text-emerald-700">
                                {kpi.lunas_pct ?? 0}%
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden">
                    <CardContent className="flex items-center gap-4 p-5">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                            <Clock className="size-5" />
                        </span>
                        <div>
                            <p className="text-xs font-bold text-muted-foreground">Belum Lunas</p>
                            <p className="text-2xl font-extrabold text-foreground">
                                {kpi.belum_lunas ?? 0}
                            </p>
                            <p className="text-[11px] font-semibold text-amber-700">
                                {kpi.belum_pct ?? 0}%
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden">
                    <CardContent className="flex items-center gap-4 p-5">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-primary">
                            <Wallet className="size-5" />
                        </span>
                        <div>
                            <p className="text-xs font-bold text-muted-foreground">
                                Total Penerimaan
                            </p>
                            <p className="text-xl font-extrabold text-foreground sm:text-2xl">
                                {formatRupiah(kpi.total_penerimaan)}
                            </p>
                            <p className="text-[11px] font-medium text-muted-foreground">
                                Tahun Ajaran {setting?.academic_year || '2026 / 2027'}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Daftar Pembayaran Siswa */}
            <Card>
                <CardHeader className="flex flex-col justify-between gap-4 border-b sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2.5">
                        <FileText className="size-5 text-primary" />
                        <CardTitle>Daftar Pembayaran Siswa</CardTitle>
                    </div>
                    <Button asChild size="sm">
                        <a href="/admin/export?type=bills">
                            <Download className="size-4" />
                            <span>Export Excel</span>
                        </a>
                    </Button>
                </CardHeader>

                <CardContent className="p-4 sm:p-6">
                    {/* Filter Bar */}
                    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama atau NISN..."
                                className="h-10 pl-9"
                            />
                        </div>

                        <select
                            value={kelas}
                            onChange={(e) => setKelas(e.target.value)}
                            className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-semibold"
                        >
                            <option value="">Semua Kelas</option>
                            {classes.map((c) => (
                                <option key={c.id} value={c.id}>
                                    Kelas {c.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={jenis}
                            onChange={(e) => setJenis(e.target.value)}
                            className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-semibold"
                        >
                            <option value="">Semua Jenis Pembayaran</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-semibold"
                        >
                            <option value="">Semua Status</option>
                            <option value="paid">Lunas</option>
                            <option value="unpaid">Belum Lunas</option>
                            <option value="pending">Menunggu Verifikasi</option>
                            <option value="rejected">Ditolak</option>
                        </select>
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden md:block">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-12">No</TableHead>
                                    <TableHead>NISN</TableHead>
                                    <TableHead>Nama Siswa</TableHead>
                                    <TableHead>Kelas</TableHead>
                                    <TableHead>Jenis</TableHead>
                                    <TableHead>Jumlah</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {visibleRows.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={9}
                                            className="py-10 text-center text-muted-foreground"
                                        >
                                            Tidak ada data tagihan ditemukan.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    visibleRows.map((row, idx) => (
                                        <TableRow key={row.id}>
                                            <TableCell className="text-muted-foreground">
                                                {(pagination.from || 1) + idx}
                                            </TableCell>
                                            <TableCell className="font-semibold text-muted-foreground">
                                                {row.nisn}
                                            </TableCell>
                                            <TableCell className="font-extrabold text-foreground">
                                                {row.student_name}
                                            </TableCell>
                                            <TableCell>{row.class_name}</TableCell>
                                            <TableCell>
                                                {row.category_name} · {row.period_label}
                                            </TableCell>
                                            <TableCell className="font-bold">
                                                {formatRupiah(row.amount)}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={getBillStatusVariant(row.status)}>
                                                    {row.status_label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {row.payment_date}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    size="icon"
                                                    onClick={() => setDetailRow(row)}
                                                >
                                                    <Eye className="size-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="flex flex-col divide-y md:hidden">
                        {visibleRows.map((row) => (
                            <div key={row.id} className="flex flex-col gap-2 py-3.5">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="font-extrabold text-foreground">
                                            {row.student_name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            NISN {row.nisn} · Kelas {row.class_name}
                                        </p>
                                    </div>
                                    <Badge variant={getBillStatusVariant(row.status)}>
                                        {row.status_label}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-semibold text-muted-foreground">
                                        {row.category_name} · {row.period_label}
                                    </span>
                                    <span className="font-extrabold text-primary">
                                        {formatRupiah(row.amount)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pagination */}
                    {pagination.last_page > 1 && (
                        <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t pt-4 sm:flex-row">
                            <p className="text-xs font-semibold text-muted-foreground">
                                Menampilkan {pagination.from}–{pagination.to} dari {pagination.total}{' '}
                                data
                            </p>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={!pagination.prev_url}
                                    asChild={Boolean(pagination.prev_url)}
                                >
                                    {pagination.prev_url ? (
                                        <a href={pagination.prev_url}>Sebelumnya</a>
                                    ) : (
                                        <span>Sebelumnya</span>
                                    )}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={!pagination.next_url}
                                    asChild={Boolean(pagination.next_url)}
                                >
                                    {pagination.next_url ? (
                                        <a href={pagination.next_url}>Berikutnya</a>
                                    ) : (
                                        <span>Berikutnya</span>
                                    )}
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Dialog open={Boolean(detailRow)} onOpenChange={(open) => !open && setDetailRow(null)}>
                <DialogContent className="max-w-md">
                    {detailRow && (
                        <>
                            <DialogHeader>
                                <DialogTitle>{detailRow.student_name}</DialogTitle>
                                <DialogDescription>
                                    NISN {detailRow.nisn} · Kelas {detailRow.class_name}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="flex flex-col gap-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Jenis Tagihan</span>
                                    <span className="font-bold">
                                        {detailRow.category_name} · {detailRow.period_label}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Nominal</span>
                                    <span className="font-extrabold text-primary">
                                        {formatRupiah(detailRow.amount)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Jatuh Tempo</span>
                                    <span className="font-semibold">{detailRow.due_date}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Status</span>
                                    <Badge variant={getBillStatusVariant(detailRow.status)}>
                                        {detailRow.status_label}
                                    </Badge>
                                </div>
                                {detailRow.status !== 'paid' && (
                                    <Button asChild className="mt-2">
                                        <a href="/admin/pembayaran">Kelola di Halaman Pembayaran</a>
                                    </Button>
                                )}
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
