import React, { useState } from 'react';
import { CheckCircle2, Image as ImageIcon, Search } from 'lucide-react';
import { ParentLayout } from '@/components/ParentLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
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
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatRupiah, getPaymentStatusVariant } from '@/lib/format';

export function RiwayatPage({
    user,
    students = [],
    activeStudent,
    payments = [],
    pagination = null,
    csrfToken,
}) {
    const [search, setSearch] = useState('');
    const [proofModalUrl, setProofModalUrl] = useState(null);

    const handleStudentChange = (studentId) => {
        window.location.href = `/riwayat?siswa=${studentId}`;
    };

    const filteredPayments = payments.filter((p) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            p.bill_label.toLowerCase().includes(q) ||
            p.method_label.toLowerCase().includes(q) ||
            p.status_label.toLowerCase().includes(q)
        );
    });

    return (
        <ParentLayout
            currentPage="riwayat"
            user={user}
            activeStudent={activeStudent}
            csrfToken={csrfToken}
        >
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-sm font-bold text-primary">Catatan Transaksi</p>
                    <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                        Riwayat Pembayaran
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Lihat seluruh pembayaran yang telah dicatat untuk siswa.
                    </p>
                </div>

                {students.length > 1 && (
                    <div className="w-full sm:w-64">
                        <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted-foreground">
                            Pilih Siswa
                        </p>
                        <Select
                            value={String(activeStudent?.id || '')}
                            onValueChange={handleStudentChange}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih siswa" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    {students.map((s) => (
                                        <SelectItem key={s.id} value={String(s.id)}>
                                            {s.name}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>

            {!activeStudent ? (
                <Card className="border-dashed p-10 text-center">
                    <p className="font-extrabold text-foreground">
                        Belum ada data siswa terhubung.
                    </p>
                </Card>
            ) : (
                <Card>
                    <CardHeader className="flex flex-col justify-between gap-4 border-b sm:flex-row sm:items-center">
                        <div>
                            <CardTitle>Transaksi {activeStudent.name}</CardTitle>
                            <CardDescription className="mt-1">
                                Pembayaran terbaru tampil paling atas.
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="relative w-full sm:w-56">
                                <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari transaksi..."
                                    className="h-10 pl-9"
                                />
                            </div>
                            <Badge variant="secondary" className="shrink-0 px-3 py-1.5">
                                {pagination?.total ?? filteredPayments.length} transaksi
                            </Badge>
                        </div>
                    </CardHeader>

                    {filteredPayments.length === 0 ? (
                        <CardContent className="p-10 text-center text-sm font-semibold text-muted-foreground">
                            Belum ada riwayat pembayaran.
                        </CardContent>
                    ) : (
                        <>
                            {/* Desktop Table */}
                            <div className="hidden md:block">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Tanggal</TableHead>
                                            <TableHead>Tagihan</TableHead>
                                            <TableHead>Metode</TableHead>
                                            <TableHead>Nominal</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Bukti</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredPayments.map((payment) => (
                                            <TableRow key={payment.id}>
                                                <TableCell className="text-muted-foreground">
                                                    {payment.payment_date_label}
                                                </TableCell>
                                                <TableCell>
                                                    <p className="font-extrabold text-foreground">
                                                        {payment.bill_label}
                                                    </p>
                                                    {payment.status === 'rejected' &&
                                                        payment.rejection_reason && (
                                                            <p className="mt-0.5 text-xs font-bold text-red-600">
                                                                Alasan: {payment.rejection_reason}
                                                            </p>
                                                        )}
                                                </TableCell>
                                                <TableCell className="font-semibold">
                                                    {payment.method_label}
                                                </TableCell>
                                                <TableCell className="font-extrabold text-foreground">
                                                    {formatRupiah(payment.amount_paid)}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={getPaymentStatusVariant(payment.status)}>
                                                        {payment.status_label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {payment.proof_url ? (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => setProofModalUrl(payment.proof_url)}
                                                        >
                                                            <ImageIcon className="size-3.5" />
                                                            <span>Lihat</span>
                                                        </Button>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">-</span>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Mobile Cards */}
                            <div className="flex flex-col divide-y md:hidden">
                                {filteredPayments.map((payment) => (
                                    <div key={payment.id} className="flex flex-col gap-3 p-4">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                                                    <CheckCircle2 className="size-4" />
                                                </span>
                                                <div>
                                                    <p className="font-extrabold text-foreground">
                                                        {payment.bill_label}
                                                    </p>
                                                    <p className="text-xs font-medium text-muted-foreground">
                                                        {payment.payment_date_label} · {payment.method_label}
                                                    </p>
                                                </div>
                                            </div>
                                            <Badge variant={getPaymentStatusVariant(payment.status)}>
                                                {payment.status_label}
                                            </Badge>
                                        </div>

                                        {payment.status === 'rejected' && payment.rejection_reason && (
                                            <p className="text-xs font-bold text-red-600">
                                                Alasan: {payment.rejection_reason}
                                            </p>
                                        )}

                                        <div className="flex items-center justify-between pt-1">
                                            <p className="text-base font-extrabold text-primary">
                                                {formatRupiah(payment.amount_paid)}
                                            </p>
                                            {payment.proof_url && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => setProofModalUrl(payment.proof_url)}
                                                >
                                                    <ImageIcon className="size-3.5" />
                                                    <span>Lihat Bukti</span>
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {pagination && pagination.last_page > 1 && (
                                <div className="flex flex-col items-center justify-between gap-3 border-t px-5 py-4 sm:flex-row">
                                    <p className="text-xs font-semibold text-muted-foreground">
                                        Halaman {pagination.current_page} dari {pagination.last_page}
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
                        </>
                    )}
                </Card>
            )}

            <Dialog open={Boolean(proofModalUrl)} onOpenChange={(open) => !open && setProofModalUrl(null)}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Bukti Transfer</DialogTitle>
                    </DialogHeader>
                    {proofModalUrl && (
                        <img
                            src={proofModalUrl}
                            alt="Bukti Transfer"
                            className="max-h-[70vh] w-full rounded-xl border object-contain"
                        />
                    )}
                </DialogContent>
            </Dialog>
        </ParentLayout>
    );
}
