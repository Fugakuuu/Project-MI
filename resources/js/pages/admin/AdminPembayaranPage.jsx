import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, CreditCard, Image as ImageIcon, Plus, X } from 'lucide-react';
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
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatRupiah, getPaymentStatusVariant } from '@/lib/format';

export function AdminPembayaranPage({
    user,
    kpi = {},
    pendingPayments = [],
    allPayments = [],
    students = [],
    categories = [],
    unpaidBills = [],
    success,
    errors,
    csrfToken,
}) {
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [selectedCategoryId, setSelectedCategoryId] = useState(
        categories[0]?.id ? String(categories[0].id) : ''
    );
    const [selectedBillId, setSelectedBillId] = useState('');
    const [rejectTarget, setRejectTarget] = useState(null);
    const [proofUrl, setProofUrl] = useState(null);

    const handleStudentSelect = (studentId) => {
        setSelectedStudentId(studentId);
        setSelectedBillId('');
        if (!studentId) return;

        // Auto-pick a category that actually has unpaid bills for this student
        const studentBills = unpaidBills.filter((b) => String(b.student_id) === String(studentId));
        if (studentBills.length > 0) {
            const hasCurrentCat = studentBills.some(
                (b) => String(b.category_id) === String(selectedCategoryId)
            );
            if (!hasCurrentCat) {
                setSelectedCategoryId(String(studentBills[0].category_id));
            }
        }
    };

    const matchingBills = useMemo(() => {
        if (!selectedStudentId) return [];
        return unpaidBills.filter((b) => {
            if (String(b.student_id) !== String(selectedStudentId)) {
                return false;
            }
            if (selectedCategoryId && String(b.category_id) !== String(selectedCategoryId)) {
                return false;
            }
            return true;
        });
    }, [unpaidBills, selectedStudentId, selectedCategoryId]);

    const selectedBill = useMemo(
        () => matchingBills.find((b) => String(b.id) === String(selectedBillId)) || matchingBills[0] || null,
        [matchingBills, selectedBillId]
    );

    return (
        <AdminLayout
            currentPage="admin.pembayaran"
            user={user}
            csrfToken={csrfToken}
            success={success}
            errors={errors}
        >
            {/* 3 KPI Cards */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Card>
                    <CardContent className="p-5">
                        <p className="text-xs font-bold text-muted-foreground">Total Pembayaran</p>
                        <p className="mt-2 text-2xl font-extrabold text-foreground">
                            {kpi.total_transaksi ?? 0} Transaksi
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
                <Card>
                    <CardContent className="p-5">
                        <p className="text-xs font-bold text-muted-foreground">Total Terverifikasi</p>
                        <p className="mt-2 text-2xl font-extrabold text-primary">
                            {formatRupiah(kpi.total_terverifikasi)}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* + Tambah Pembayaran Baru (Tunai) */}
            <Card className="mb-6">
                <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Plus className="size-4 text-primary" />
                        <span>Tambah Pembayaran Baru (Tunai)</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <form
                        method="POST"
                        action="/admin/pembayaran/cash"
                        className="grid grid-cols-1 gap-4 md:grid-cols-2"
                    >
                        <input type="hidden" name="_token" value={csrfToken} />

                        <div>
                            <label className="mb-1.5 block text-xs font-bold text-muted-foreground">
                                Siswa *
                            </label>
                            <select
                                required
                                value={selectedStudentId}
                                onChange={(e) => handleStudentSelect(e.target.value)}
                                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-semibold"
                            >
                                <option value="">-- Pilih Siswa --</option>
                                {students.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name} (Kelas {s.class_name})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-bold text-muted-foreground">
                                Jenis Pembayaran
                            </label>
                            <select
                                value={selectedCategoryId}
                                onChange={(e) => {
                                    setSelectedCategoryId(e.target.value);
                                    setSelectedBillId('');
                                }}
                                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-semibold"
                            >
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-bold text-muted-foreground">
                                Tagihan / Periode *
                            </label>
                            <select
                                name="bill_id"
                                value={selectedBill ? String(selectedBill.id) : ''}
                                onChange={(e) => setSelectedBillId(e.target.value)}
                                disabled={!selectedStudentId || matchingBills.length === 0}
                                required
                                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-semibold disabled:opacity-60"
                            >
                                {!selectedStudentId ? (
                                    <option value="">-- Pilih siswa terlebih dahulu --</option>
                                ) : matchingBills.length === 0 ? (
                                    <option value="">Tidak ada tagihan belum lunas</option>
                                ) : (
                                    matchingBills.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.category_name} · {b.period_label}
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-bold text-muted-foreground">
                                Jumlah (Rp) *
                            </label>
                            <input
                                type="hidden"
                                name="amount_paid"
                                value={selectedBill ? selectedBill.amount : 0}
                            />
                            <Input
                                readOnly
                                value={selectedBill ? formatRupiah(selectedBill.amount) : 'Rp 0'}
                                className="bg-muted/40 font-bold"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <Button type="submit" disabled={!selectedBill}>
                                <CreditCard className="size-4" />
                                <span>Tambah Pembayaran</span>
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {/* Menunggu Verifikasi */}
            <Card className="mb-6 border-amber-200 bg-amber-50/40">
                <CardHeader className="border-b border-amber-200/70 pb-4">
                    <CardTitle className="flex items-center gap-2 text-base text-amber-800">
                        <AlertCircle className="size-4" />
                        <span>Menunggu Verifikasi ({pendingPayments.length})</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    {pendingPayments.length === 0 ? (
                        <p className="p-6 text-center text-sm font-semibold text-muted-foreground">
                            Tidak ada bukti transfer yang menunggu verifikasi.
                        </p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead>Nama</TableHead>
                                    <TableHead>Kelas</TableHead>
                                    <TableHead>Jenis</TableHead>
                                    <TableHead>Bulan / Periode</TableHead>
                                    <TableHead>Jumlah</TableHead>
                                    <TableHead>Bukti</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pendingPayments.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell className="text-muted-foreground">
                                            {p.payment_date}
                                        </TableCell>
                                        <TableCell className="font-extrabold">
                                            {p.student_name}
                                        </TableCell>
                                        <TableCell>{p.class_name}</TableCell>
                                        <TableCell>{p.category_name}</TableCell>
                                        <TableCell>{p.period_label}</TableCell>
                                        <TableCell className="font-bold">
                                            {formatRupiah(p.amount_paid)}
                                        </TableCell>
                                        <TableCell>
                                            {p.proof_url ? (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setProofUrl(p.proof_url)}
                                                >
                                                    <ImageIcon className="size-3.5" />
                                                    <span>Lihat</span>
                                                </Button>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">
                                                    Tidak ada
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <form
                                                    method="POST"
                                                    action={`/admin/pembayaran/${p.id}/verify`}
                                                >
                                                    <input
                                                        type="hidden"
                                                        name="_token"
                                                        value={csrfToken}
                                                    />
                                                    <input
                                                        type="hidden"
                                                        name="decision"
                                                        value="approved"
                                                    />
                                                    <Button
                                                        type="submit"
                                                        size="sm"
                                                        variant="secondary"
                                                        className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                                    >
                                                        <Check className="size-3.5" />
                                                        <span>Verifikasi</span>
                                                    </Button>
                                                </form>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => setRejectTarget(p)}
                                                >
                                                    <X className="size-3.5" />
                                                    <span>Tolak</span>
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Semua Pembayaran */}
            <Card>
                <CardHeader className="border-b pb-4">
                    <CardTitle className="text-base">Semua Pembayaran</CardTitle>
                </CardHeader>
                <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Tanggal</TableHead>
                            <TableHead>Nama</TableHead>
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
                        {allPayments.map((p) => (
                            <TableRow key={p.id}>
                                <TableCell className="text-muted-foreground">
                                    {p.payment_date}
                                </TableCell>
                                <TableCell className="font-extrabold">{p.student_name}</TableCell>
                                <TableCell>{p.class_name}</TableCell>
                                <TableCell>{p.category_name}</TableCell>
                                <TableCell>
                                    <Badge variant="outline">{p.method_label || '-'}</Badge>
                                </TableCell>
                                <TableCell>{p.period_label}</TableCell>
                                <TableCell className="font-bold">
                                    {formatRupiah(p.amount_paid)}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={getPaymentStatusVariant(p.status)}>
                                        {p.status_label}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    {p.proof_url ? (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="h-8 rounded-lg text-xs"
                                            onClick={() => setProofUrl(p.proof_url)}
                                        >
                                            Lihat Bukti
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
            </Card>

            {/* Reject Reason Modal */}
            <Dialog open={Boolean(rejectTarget)} onOpenChange={(o) => !o && setRejectTarget(null)}>
                <DialogContent className="max-w-sm">
                    {rejectTarget && (
                        <>
                            <DialogHeader>
                                <DialogTitle>Tolak Bukti Pembayaran</DialogTitle>
                            </DialogHeader>
                            <form
                                method="POST"
                                action={`/admin/pembayaran/${rejectTarget.id}/verify`}
                                className="flex flex-col gap-4"
                            >
                                <input type="hidden" name="_token" value={csrfToken} />
                                <input type="hidden" name="decision" value="rejected" />
                                <div>
                                    <label className="mb-1.5 block text-xs font-bold">
                                        Alasan Penolakan *
                                    </label>
                                    <Input
                                        name="rejection_reason"
                                        placeholder="Contoh: Nominal tidak sesuai atau foto buram"
                                        required
                                    />
                                </div>
                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setRejectTarget(null)}
                                    >
                                        Batal
                                    </Button>
                                    <Button type="submit" variant="destructive">
                                        Tolak Pembayaran
                                    </Button>
                                </DialogFooter>
                            </form>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Proof Image Preview Modal */}
            <Dialog open={Boolean(proofUrl)} onOpenChange={(o) => !o && setProofUrl(null)}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Bukti Transfer</DialogTitle>
                    </DialogHeader>
                    {proofUrl && (
                        <img
                            src={proofUrl}
                            alt="Bukti Transfer"
                            className="max-h-[70vh] w-full rounded-xl border object-contain"
                        />
                    )}
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
