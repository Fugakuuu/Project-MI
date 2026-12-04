import React, { useState } from 'react';
import { Upload, Eye, Landmark, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { ParentLayout } from '@/components/ParentLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatRupiah, getBillStatusVariant } from '@/lib/format';

export function PembayaranPage({
    user,
    students = [],
    activeStudent,
    bills = [],
    pagination = null,
    setting = {},
    success = null,
    errors = [],
    csrfToken,
}) {
    const [selectedBill, setSelectedBill] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [selectedFileName, setSelectedFileName] = useState('');

    const handleStudentChange = (studentId) => {
        window.location.href = `/pembayaran?siswa=${studentId}`;
    };

    const openBillModal = (bill) => {
        setSelectedBill(bill);
        setPreviewUrl(null);
        setSelectedFileName('');
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) {
            setPreviewUrl(null);
            setSelectedFileName('');
            return;
        }
        setSelectedFileName(file.name);
        setPreviewUrl(URL.createObjectURL(file));
    };

    return (
        <ParentLayout
            currentPage="pembayaran"
            user={user}
            activeStudent={activeStudent}
            csrfToken={csrfToken}
        >
            {/* Header */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-sm font-bold text-primary">Kelola Pembayaran</p>
                    <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                        Tagihan & Pembayaran
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Unggah bukti transfer untuk tagihan yang belum lunas.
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

            {success && (
                <Alert variant="success" className="mb-5">
                    <AlertDescription>{success}</AlertDescription>
                </Alert>
            )}

            {errors.length > 0 && (
                <Alert variant="destructive" className="mb-5">
                    <AlertDescription>{errors[0]}</AlertDescription>
                </Alert>
            )}

            {!activeStudent ? (
                <Card className="border-dashed p-10 text-center">
                    <p className="font-extrabold text-foreground">
                        Belum ada data siswa terhubung.
                    </p>
                </Card>
            ) : (
                <div className="flex flex-col gap-6">
                    {/* Student Banner + Bank Card */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                        <Card className="border-0 bg-primary text-primary-foreground lg:col-span-7">
                            <CardContent className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                                        Tagihan Siswa
                                    </p>
                                    <h2 className="mt-1.5 text-xl font-extrabold">{activeStudent.name}</h2>
                                    <p className="mt-0.5 text-sm font-semibold text-emerald-100">
                                        Kelas {activeStudent.class_name || '-'} · NISN {activeStudent.nisn}
                                    </p>
                                </div>
                                {activeStudent.is_yatim && (
                                    <Badge className="w-fit bg-amber-300 text-amber-950 hover:bg-amber-300">
                                        Bebas SPP
                                    </Badge>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="lg:col-span-5">
                            <CardContent className="flex items-center gap-3.5 p-5">
                                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                                    <Landmark className="size-5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-bold text-muted-foreground">
                                        Rekening Resmi Sekolah
                                    </p>
                                    <p className="mt-0.5 truncate text-sm font-extrabold text-primary">
                                        {setting?.bank_name} · {setting?.bank_account_no}
                                    </p>
                                    <p className="text-xs font-medium text-muted-foreground">
                                        a.n. {setting?.bank_account_name}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Bills Table (Desktop) + Cards (Mobile) */}
                    <Card>
                        <CardHeader className="border-b">
                            <CardTitle>Daftar Tagihan</CardTitle>
                            <CardDescription>
                                Tagihan SPP harus dibayar berurutan dari bulan terlama.
                            </CardDescription>
                        </CardHeader>

                        {bills.length === 0 ? (
                            <CardContent className="p-10 text-center text-sm font-semibold text-muted-foreground">
                                Belum ada tagihan.
                            </CardContent>
                        ) : (
                            <>
                                {/* Desktop Table */}
                                <div className="hidden md:block">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-14">No</TableHead>
                                                <TableHead>Nama Tagihan</TableHead>
                                                <TableHead>Periode</TableHead>
                                                <TableHead>Jatuh Tempo</TableHead>
                                                <TableHead>Nominal</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Aksi</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {bills.map((bill, idx) => (
                                                <TableRow key={bill.id}>
                                                    <TableCell className="font-bold text-muted-foreground">
                                                        {(pagination?.from || 1) + idx}
                                                    </TableCell>
                                                    <TableCell>
                                                        <p className="font-extrabold text-foreground">
                                                            {bill.category_name}
                                                        </p>
                                                        {bill.blocking_period && bill.status !== 'paid' && (
                                                            <p className="mt-0.5 text-xs font-bold text-orange-600">
                                                                Lunasi {bill.blocking_period} dulu
                                                            </p>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="font-semibold">
                                                        {bill.period_label}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">
                                                        {bill.due_date_short}
                                                    </TableCell>
                                                    <TableCell className="font-extrabold text-foreground">
                                                        {formatRupiah(bill.amount)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant={getBillStatusVariant(bill.status)}>
                                                            {bill.status_label}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant={
                                                                bill.can_upload ? 'default' : 'outline'
                                                            }
                                                            onClick={() => openBillModal(bill)}
                                                        >
                                                            {bill.can_upload ? (
                                                                <>
                                                                    <Upload className="size-3.5" />
                                                                    <span>
                                                                        {bill.status === 'rejected'
                                                                            ? 'Unggah Ulang'
                                                                            : 'Bayar'}
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Eye className="size-3.5" />
                                                                    <span>Detail</span>
                                                                </>
                                                            )}
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>

                                {/* Mobile Cards */}
                                <div className="flex flex-col divide-y md:hidden">
                                    {bills.map((bill) => (
                                        <div key={bill.id} className="flex flex-col gap-3 p-4">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <p className="font-extrabold text-foreground">
                                                        {bill.category_name} · {bill.period_label}
                                                    </p>
                                                    <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                                                        {bill.due_date_label}
                                                    </p>
                                                </div>
                                                <Badge variant={getBillStatusVariant(bill.status)}>
                                                    {bill.status_label}
                                                </Badge>
                                            </div>

                                            {bill.blocking_period && bill.status !== 'paid' && (
                                                <p className="text-xs font-bold text-orange-600">
                                                    Lunasi {bill.blocking_period} terlebih dahulu.
                                                </p>
                                            )}

                                            <div className="flex items-center justify-between gap-2 pt-1">
                                                <p className="text-base font-extrabold text-primary">
                                                    {formatRupiah(bill.amount)}
                                                </p>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant={bill.can_upload ? 'default' : 'outline'}
                                                    onClick={() => openBillModal(bill)}
                                                >
                                                    {bill.can_upload
                                                        ? bill.status === 'rejected'
                                                            ? 'Unggah Ulang'
                                                            : 'Unggah Bukti'
                                                        : 'Lihat Detail'}
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pagination && pagination.last_page > 1 && (
                                    <div className="flex flex-col items-center justify-between gap-3 border-t px-5 py-4 sm:flex-row">
                                        <p className="text-xs font-semibold text-muted-foreground">
                                            Menampilkan {pagination.from}–{pagination.to} dari{' '}
                                            {pagination.total} tagihan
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
                </div>
            )}

            {/* Bill Detail & Upload Dialog */}
            <Dialog open={Boolean(selectedBill)} onOpenChange={(open) => !open && setSelectedBill(null)}>
                <DialogContent className="max-w-md">
                    {selectedBill && (
                        <>
                            <DialogHeader>
                                <DialogTitle>
                                    {selectedBill.category_name} · {selectedBill.period_label}
                                </DialogTitle>
                                <DialogDescription>
                                    {selectedBill.due_date_label}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between rounded-xl border bg-secondary/40 p-4">
                                    <div>
                                        <p className="text-xs font-bold text-muted-foreground">
                                            Total Pembayaran Penuh
                                        </p>
                                        <p className="mt-1 text-xl font-extrabold text-primary">
                                            {formatRupiah(selectedBill.amount)}
                                        </p>
                                    </div>
                                    <Badge variant={getBillStatusVariant(selectedBill.status)}>
                                        {selectedBill.status_label}
                                    </Badge>
                                </div>

                                {selectedBill.status === 'rejected' && selectedBill.rejection_reason && (
                                    <Alert variant="destructive">
                                        <AlertTriangle className="size-4" />
                                        <AlertDescription>
                                            Alasan penolakan: {selectedBill.rejection_reason}
                                        </AlertDescription>
                                    </Alert>
                                )}

                                {selectedBill.blocking_period && selectedBill.status !== 'paid' && (
                                    <Alert variant="warning">
                                        <AlertTriangle className="size-4" />
                                        <AlertDescription>
                                            Pembayaran SPP harus berurutan. Lunasi{' '}
                                            <strong>{selectedBill.blocking_period}</strong> terlebih
                                            dahulu.
                                        </AlertDescription>
                                    </Alert>
                                )}

                                {selectedBill.status === 'pending' && (
                                    <Alert variant="warning">
                                        <Clock className="size-4" />
                                        <AlertDescription>
                                            Bukti transfer sudah dikirim dan sedang menunggu verifikasi
                                            dari Tata Usaha.
                                        </AlertDescription>
                                    </Alert>
                                )}

                                {selectedBill.status === 'paid' && (
                                    <Alert variant="success">
                                        <CheckCircle2 className="size-4" />
                                        <AlertDescription>
                                            Tagihan ini telah lunas dan diverifikasi.
                                        </AlertDescription>
                                    </Alert>
                                )}

                                {selectedBill.can_upload && (
                                    <form
                                        method="POST"
                                        action={`/pembayaran/${selectedBill.id}/upload`}
                                        encType="multipart/form-data"
                                        className="flex flex-col gap-4"
                                    >
                                        <input type="hidden" name="_token" value={csrfToken} />

                                        <div className="rounded-xl border bg-muted/30 p-3 text-xs text-muted-foreground">
                                            Transfer nominal tepat{' '}
                                            <strong className="text-foreground">
                                                {formatRupiah(selectedBill.amount)}
                                            </strong>{' '}
                                            ke <strong>{setting?.bank_name}</strong>{' '}
                                            <strong>{setting?.bank_account_no}</strong> (a.n.{' '}
                                            {setting?.bank_account_name}).
                                        </div>

                                        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/30 bg-secondary/20 p-5 text-center transition-colors hover:bg-secondary/40">
                                            <Upload className="size-6 text-primary" />
                                            <span className="text-sm font-bold text-primary">
                                                {selectedFileName || 'Pilih Foto Bukti Transfer'}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                Format JPG/PNG, maksimal 2 MB
                                            </span>
                                            <input
                                                type="file"
                                                name="proof_image"
                                                accept="image/jpeg,image/png,image/jpg"
                                                required
                                                className="sr-only"
                                                onChange={handleFileChange}
                                            />
                                        </label>

                                        {previewUrl && (
                                            <img
                                                src={previewUrl}
                                                alt="Preview bukti transfer"
                                                className="max-h-48 w-full rounded-xl border object-contain bg-muted/20"
                                            />
                                        )}

                                        <DialogFooter>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => setSelectedBill(null)}
                                            >
                                                Batal
                                            </Button>
                                            <Button type="submit">Kirim Bukti Transfer</Button>
                                        </DialogFooter>
                                    </form>
                                )}
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </ParentLayout>
    );
}
