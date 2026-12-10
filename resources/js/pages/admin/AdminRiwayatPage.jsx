import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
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
import { formatRupiah, getPaymentStatusVariant } from '@/lib/format';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

export function AdminRiwayatPage({
    user,
    kpi: initialKpi = {},
    rows: initialRows = [],
    pagination: initialPagination = {},
    filters = {},
    classes = [],
    success,
    errors,
    csrfToken,
}) {
    const [kpi, setKpi] = useState(initialKpi);
    const [rows, setRows] = useState(initialRows);
    const [proofUrl, setProofUrl] = useState(null);
    const [pagination, setPagination] = useState(initialPagination);
    const [search, setSearch] = useState(filters.q || '');
    const [kelas, setKelas] = useState(filters.kelas || '');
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
            if (status) params.set('status', status);

            const queryString = params.toString();
            const url = queryString ? `/admin/riwayat?${queryString}` : '/admin/riwayat';

            try {
                const res = await fetch(url, {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });
                if (res.ok) {
                    const data = await res.json();
                    setKpi(data.kpi || {});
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
    }, [search, kelas, status]);

    const visibleRows = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return rows;
        return rows.filter(
            (r) =>
                r.student_name.toLowerCase().includes(q) ||
                r.category_name.toLowerCase().includes(q)
        );
    }, [rows, search]);
    return (
        <AdminLayout
            currentPage="admin.riwayat"
            user={user}
            csrfToken={csrfToken}
            success={success}
            errors={errors}
        >
            {/* 3 KPI Cards */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Card>
                    <CardContent className="p-5">
                        <p className="text-xs font-bold text-muted-foreground">
                            Total Transaksi (filter)
                        </p>
                        <p className="mt-2 text-2xl font-extrabold text-foreground">
                            {kpi.total_transaksi ?? 0} Transaksi
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-5">
                        <p className="text-xs font-bold text-muted-foreground">Total Terverifikasi</p>
                        <p className="mt-2 text-2xl font-extrabold text-primary">
                            {formatRupiah(kpi.total_terverifikasi)}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-5">
                        <p className="text-xs font-bold text-muted-foreground">
                            Menunggu Verifikasi
                        </p>
                        <p className="mt-2 text-2xl font-extrabold text-amber-600">
                            {kpi.menunggu_verifikasi ?? 0} Transaksi
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardContent className="p-4 sm:p-6">
                    <div className="mb-5 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                        <div className="flex flex-1 flex-wrap items-center gap-3">
                            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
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
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-semibold"
                            >
                                <option value="">Semua Status</option>
                                <option value="approved">Terverifikasi</option>
                                <option value="pending">Menunggu Verifikasi</option>
                                <option value="rejected">Ditolak</option>
                            </select>
                        </div>

                        <Button asChild size="sm">
                            <a href="/admin/export?type=payments">
                                <Download className="size-4" />
                                <span>Export Excel</span>
                            </a>
                        </Button>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12">No</TableHead>
                                <TableHead>Tanggal</TableHead>
                                <TableHead>Nama Siswa</TableHead>
                                <TableHead>Kelas</TableHead>
                                <TableHead>Jenis</TableHead>
                                <TableHead>Metode</TableHead>
                                <TableHead>Bulan / Periode</TableHead>
                                <TableHead>Jumlah</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Detail</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {visibleRows.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={10}
                                        className="py-10 text-center text-muted-foreground"
                                    >
                                        Belum ada riwayat transaksi.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                visibleRows.map((row, idx) => (
                                    <TableRow key={row.id}>
                                        <TableCell className="text-muted-foreground">
                                            {(pagination.from || 1) + idx}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {row.payment_date}
                                        </TableCell>
                                        <TableCell className="font-extrabold">
                                            {row.student_name}
                                        </TableCell>
                                        <TableCell>{row.class_name}</TableCell>
                                        <TableCell>{row.category_name}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{row.method_label || '-'}</Badge>
                                        </TableCell>
                                        <TableCell>{row.period_label}</TableCell>
                                        <TableCell className="font-bold">
                                            {formatRupiah(row.amount_paid)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getPaymentStatusVariant(row.status)}>
                                                {row.status_label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {row.proof_url ? (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8 rounded-lg text-xs"
                                                    onClick={() => setProofUrl(row.proof_url)}
                                                >
                                                    Lihat Bukti
                                                </Button>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">-</span>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>

                    {pagination.last_page > 1 && (
                        <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t pt-4 sm:flex-row">
                            <p className="text-xs font-semibold text-muted-foreground">
                                Menampilkan {pagination.from}–{pagination.to} dari {pagination.total}{' '}
                                transaksi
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

            <Dialog open={Boolean(proofUrl)} onOpenChange={(o) => !o && setProofUrl(null)}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Detail Bukti Transfer</DialogTitle>
                    </DialogHeader>
                    {proofUrl && (
                        <div className="overflow-hidden rounded-xl border">
                            <img
                                src={proofUrl}
                                alt="Bukti Transfer"
                                className="max-h-[70vh] w-full object-contain bg-muted/20"
                            />
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
