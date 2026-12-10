import React, { useState } from 'react';
import {
    Wallet,
    CheckCircle2,
    Clock,
    AlertCircle,
    ArrowRight,
    Copy,
    Check,
    Landmark,
} from 'lucide-react';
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
import { formatRupiah, getBillStatusVariant } from '@/lib/format';

export function DashboardPage({
    user,
    students = [],
    activeStudent,
    needsPasswordSetup = false,
    stats = {},
    recentBills = [],
    setting = {},
    success = null,
    csrfToken,
}) {
    const [copied, setCopied] = useState(false);

    const handleStudentChange = (studentId) => {
        window.location.href = `/dashboard?siswa=${studentId}`;
    };

    const handleCopyAccount = () => {
        if (!setting?.bank_account_no) return;
        navigator.clipboard?.writeText(setting.bank_account_no);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <ParentLayout
            currentPage="dashboard"
            user={user}
            activeStudent={activeStudent}
            csrfToken={csrfToken}
        >
            {needsPasswordSetup && (
                <Card className="mb-6 border-amber-300 bg-amber-50/80 shadow-sm">
                    <CardContent className="p-5">
                        <h3 className="text-sm font-extrabold text-amber-900">
                            Atur Kata Sandi Baru Anda
                        </h3>
                        <p className="mt-1 text-xs text-amber-800">
                            Anda masih menggunakan kata sandi default. Silakan atur kata sandi baru untuk keamanan akun.
                        </p>
                        <form method="POST" action="/password/update" className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <input type="hidden" name="_token" value={csrfToken} />
                            <input
                                type="password"
                                name="password_baru"
                                minLength={6}
                                required
                                placeholder="Kata sandi baru (min. 6 karakter)"
                                className="h-9 rounded-xl border border-amber-300 bg-white px-3 text-xs"
                            />
                            <input
                                type="password"
                                name="password_baru_confirmation"
                                minLength={6}
                                required
                                placeholder="Konfirmasi kata sandi baru"
                                className="h-9 rounded-xl border border-amber-300 bg-white px-3 text-xs"
                            />
                            <Button type="submit" size="sm" className="h-9 rounded-xl">
                                Simpan Kata Sandi
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* Tambah Data Anak */}
            <Card className="mb-6 border-black/5 shadow-sm">
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-extrabold text-foreground">Tautkan Data Anak</p>
                        <p className="text-xs text-muted-foreground">
                            Masukkan NIS anak untuk menambahkan atau menautkan data siswa ke akun Anda.
                        </p>
                    </div>
                    <form method="POST" action="/anak/tambah" className="flex flex-wrap items-center gap-2">
                        <input type="hidden" name="_token" value={csrfToken} />
                        <input
                            type="text"
                            name="nis"
                            required
                            placeholder="Masukkan NIS anak..."
                            className="h-9 w-48 rounded-xl border border-input bg-background px-3 text-xs"
                        />
                        <Button type="submit" size="sm" variant="outline" className="h-9 rounded-xl">
                            Tambah Anak
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Header */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-sm font-bold text-primary">
                        Selamat datang kembali, {user?.name}!
                    </p>
                    <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                        Ringkasan Pembayaran
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Pantau status pembayaran pendidikan putra-putri Anda.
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
                <Alert variant="success" className="mb-6">
                    <AlertDescription>{success}</AlertDescription>
                </Alert>
            )}

            {!activeStudent ? (
                <Card className="border-dashed p-10 text-center">
                    <p className="font-extrabold text-foreground">
                        Belum ada data siswa terhubung.
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Hubungi Tata Usaha MI Nurul Falah untuk menghubungkan akun Anda dengan data siswa.
                    </p>
                </Card>
            ) : (
                <div className="flex flex-col gap-6">
                    {/* Student Info Banner + 4 KPI Summary Cards */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                        <Card className="relative overflow-hidden border-0 bg-primary text-primary-foreground shadow-md lg:col-span-5">
                            <CardContent className="relative z-10 flex h-full flex-col justify-between p-6">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">
                                        Siswa Aktif · {setting?.academic_year || '2026 / 2027'}
                                    </p>
                                    <h2 className="mt-3 text-2xl font-extrabold">
                                        {activeStudent.name}
                                    </h2>
                                    <p className="mt-1 text-sm font-semibold text-emerald-100">
                                        Kelas {activeStudent.class_name || '-'} · NIS {activeStudent.nis || activeStudent.nisn}
                                    </p>
                                </div>
                                <div className="mt-5 flex flex-wrap items-center gap-2">
                                    {activeStudent.is_yatim && (
                                        <Badge className="bg-amber-300 text-amber-950 hover:bg-amber-300">
                                            Siswa Yatim · Bebas SPP
                                        </Badge>
                                    )}
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="secondary"
                                        className="ml-auto bg-white/15 text-white hover:bg-white/25"
                                    >
                                        <a href={`/pembayaran?siswa=${activeStudent.id}`}>
                                            Bayar Sekarang
                                            <ArrowRight className="size-4" />
                                        </a>
                                    </Button>
                                </div>
                            </CardContent>
                            <span className="pointer-events-none absolute -right-10 -top-12 size-44 rounded-full border-[20px] border-white/10" />
                            <span className="pointer-events-none absolute -bottom-14 right-14 size-32 rounded-full bg-white/5" />
                        </Card>

                        <div className="grid grid-cols-2 gap-4 lg:col-span-7">
                            <Card>
                                <CardContent className="p-5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-muted-foreground sm:text-sm">
                                            Total Tagihan
                                        </span>
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                                            <Wallet className="size-4" />
                                        </span>
                                    </div>
                                    <p className="mt-3 text-lg font-extrabold text-foreground sm:text-2xl">
                                        {formatRupiah(stats.total)}
                                    </p>
                                    <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                                        Semua tagihan diterbitkan
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-muted-foreground sm:text-sm">
                                            Sudah Dibayar
                                        </span>
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                            <CheckCircle2 className="size-4" />
                                        </span>
                                    </div>
                                    <p className="mt-3 text-lg font-extrabold text-emerald-700 sm:text-2xl">
                                        {formatRupiah(stats.paid)}
                                    </p>
                                    <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                                        Terverifikasi lunas
                                    </p>
                                </CardContent>
                            </Card>

                            <Card className="border-red-100">
                                <CardContent className="p-5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-muted-foreground sm:text-sm">
                                            Belum Dibayar
                                        </span>
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
                                            <AlertCircle className="size-4" />
                                        </span>
                                    </div>
                                    <p className="mt-3 text-lg font-extrabold text-red-600 sm:text-2xl">
                                        {formatRupiah(stats.unpaid)}
                                    </p>
                                    <a
                                        href={`/pembayaran?siswa=${activeStudent.id}`}
                                        className="mt-1 inline-block text-[11px] font-extrabold text-primary hover:underline"
                                    >
                                        Lihat tagihan →
                                    </a>
                                </CardContent>
                            </Card>

                            <Card className="border-amber-100">
                                <CardContent className="p-5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-muted-foreground sm:text-sm">
                                            Menunggu Verifikasi
                                        </span>
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                            <Clock className="size-4" />
                                        </span>
                                    </div>
                                    <p className="mt-3 text-lg font-extrabold text-amber-700 sm:text-2xl">
                                        {formatRupiah(stats.pending)}
                                    </p>
                                    <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                                        Sedang dicek Admin TU
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Recent Bills + Official Bank Info */}
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                        <Card className="xl:col-span-8">
                            <CardHeader className="flex flex-row items-center justify-between pb-4">
                                <div>
                                    <CardTitle>Tagihan Terbaru</CardTitle>
                                    <CardDescription className="mt-1">
                                        Status tagihan {activeStudent.name}
                                    </CardDescription>
                                </div>
                                <Button asChild variant="ghost" size="sm" className="text-primary">
                                    <a href={`/pembayaran?siswa=${activeStudent.id}`}>Lihat Semua</a>
                                </Button>
                            </CardHeader>
                            <CardContent className="divide-y">
                                {recentBills.length === 0 ? (
                                    <p className="py-8 text-center text-sm font-semibold text-muted-foreground">
                                        Belum ada tagihan.
                                    </p>
                                ) : (
                                    recentBills.map((bill) => (
                                        <div
                                            key={bill.id}
                                            className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                                        >
                                            <div className="flex items-start gap-3">
                                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-xs font-extrabold text-primary">
                                                    {bill.category_name.slice(0, 3).toUpperCase()}
                                                </span>
                                                <div>
                                                    <p className="text-sm font-extrabold text-foreground">
                                                        {bill.category_name}
                                                        {bill.month ? ` · ${bill.period_label}` : ''}
                                                    </p>
                                                    <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                                                        {bill.due_date_label}
                                                    </p>
                                                    {bill.blocking_period && bill.status !== 'paid' && (
                                                        <p className="mt-1 text-xs font-bold text-orange-600">
                                                            Lunasi {bill.blocking_period} terlebih dahulu.
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                                                <p className="text-sm font-extrabold text-foreground">
                                                    {formatRupiah(bill.amount)}
                                                </p>
                                                <Badge variant={getBillStatusVariant(bill.status)}>
                                                    {bill.status_label}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>

                        <Card className="xl:col-span-4">
                            <CardHeader>
                                <div className="flex items-center gap-2.5">
                                    <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-primary">
                                        <Landmark className="size-4" />
                                    </span>
                                    <div>
                                        <CardTitle className="text-base">Rekening Resmi Sekolah</CardTitle>
                                        <CardDescription>Transfer ke rekening berikut</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4">
                                <div className="rounded-xl border bg-secondary/40 p-4">
                                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        {setting?.bank_name || 'Bank BRI'}
                                    </p>
                                    <div className="mt-2 flex items-center justify-between gap-2">
                                        <p className="text-lg font-extrabold tracking-tight text-primary">
                                            {setting?.bank_account_no || '-'}
                                        </p>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={handleCopyAccount}
                                        >
                                            {copied ? (
                                                <>
                                                    <Check className="size-3.5 text-emerald-600" />
                                                    <span>Disalin</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="size-3.5" />
                                                    <span>Salin</span>
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                    <p className="mt-2 text-xs font-semibold text-muted-foreground">
                                        a.n. {setting?.bank_account_name || 'MI Nurul Falah'}
                                    </p>
                                </div>

                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Setelah melakukan transfer, buka halaman{' '}
                                    <a
                                        href={`/pembayaran?siswa=${activeStudent.id}`}
                                        className="font-bold text-primary hover:underline"
                                    >
                                        Pembayaran
                                    </a>{' '}
                                    untuk mengunggah bukti transfer agar diverifikasi oleh Tata Usaha.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </ParentLayout>
    );
}
