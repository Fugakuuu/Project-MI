import React, { useMemo, useState } from 'react';
import {
    PlusCircle,
    Settings,
    KeyRound,
    Info,
    CheckSquare,
    Square,
    Eye,
    EyeOff,
    UserPlus,
    Trash2,
    ShieldCheck,
} from 'lucide-react';
import { AdminLayout } from '@/components/AdminLayout';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

const MONTHS = [
    { value: '1', label: 'Januari' },
    { value: '2', label: 'Februari' },
    { value: '3', label: 'Maret' },
    { value: '4', label: 'April' },
    { value: '5', label: 'Mei' },
    { value: '6', label: 'Juni' },
    { value: '7', label: 'Juli' },
    { value: '8', label: 'Agustus' },
    { value: '9', label: 'September' },
    { value: '10', label: 'Oktober' },
    { value: '11', label: 'November' },
    { value: '12', label: 'Desember' },
];

export function AdminPengaturanPage({
    user,
    setting = {},
    categories = [],
    classes = [],
    students = [],
    admins = [],
    success,
    errors,
    csrfToken,
}) {
    const defaultCategory = categories[0] || { id: '', name: 'SPP', type: 'monthly' };
    const [categoryId, setCategoryId] = useState(String(defaultCategory.id || ''));
    const [month, setMonth] = useState(String(new Date().getMonth() + 1));
    const [year, setYear] = useState(String(new Date().getFullYear()));
    const [targetType, setTargetType] = useState('class');
    const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id ? String(classes[0].id) : '');
    const [deleteAdminTarget, setDeleteAdminTarget] = useState(null);

    const getDefaultAmountForCategory = (catId) => {
        const cat = categories.find((c) => String(c.id) === String(catId));
        if (!cat) return setting.default_spp ?? 55000;
        if (cat.name.toLowerCase().includes('lks')) {
            return setting.default_lks ?? 150000;
        }
        return setting.default_spp ?? 55000;
    };

    const [amount, setAmount] = useState(String(getDefaultAmountForCategory(defaultCategory.id)));

    const classStudents = useMemo(() => {
        if (targetType !== 'class' || !selectedClassId) return [];
        return students.filter((s) => String(s.class_id) === String(selectedClassId));
    }, [students, targetType, selectedClassId]);

    const [selectedStudentIds, setSelectedStudentIds] = useState(() =>
        students
            .filter((s) => String(s.class_id) === String(classes[0]?.id || '') && !s.is_yatim)
            .map((s) => s.id)
    );

    const handleCategoryChange = (newCatId) => {
        setCategoryId(newCatId);
        setAmount(String(getDefaultAmountForCategory(newCatId)));
    };

    const handleClassChange = (newClassId) => {
        setSelectedClassId(newClassId);
        const eligibleIds = students
            .filter((s) => String(s.class_id) === String(newClassId) && !s.is_yatim)
            .map((s) => s.id);
        setSelectedStudentIds(eligibleIds);
    };

    const toggleStudent = (id) => {
        setSelectedStudentIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const selectAllInClass = () => {
        const eligibleIds = classStudents.filter((s) => !s.is_yatim).map((s) => s.id);
        setSelectedStudentIds(eligibleIds);
    };

    const deselectAllInClass = () => {
        setSelectedStudentIds([]);
    };

    const [showProfilePassword, setShowProfilePassword] = useState(false);

    const activeTab = typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('tab') || 'tagihan'
        : 'tagihan';

    return (
        <AdminLayout
            currentPage="admin.pengaturan"
            pageTitle={activeTab === 'profile' ? 'Profile Admin' : activeTab === 'setting' ? 'Pengaturan Sekolah' : 'Penetapan Tagihan'}
            user={user}
            setting={setting}
            success={success}
            errors={errors}
            csrfToken={csrfToken}
        >
            <div className="space-y-6">
                {activeTab === 'profile' && (
                    <Card className="border-black/5 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-base font-extrabold">Profile Administrator</CardTitle>
                            <CardDescription>Ubah nama, username, email, dan kata sandi akun administrator.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form method="POST" action="/admin/akun" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <input type="hidden" name="_token" value={csrfToken} />
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-muted-foreground">Nama Admin</label>
                                    <Input name="name" defaultValue={user?.name || 'Administrator'} required />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-muted-foreground">Username Admin</label>
                                    <Input name="username" defaultValue={user?.username || 'admin'} required />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-muted-foreground">Email Admin</label>
                                    <Input type="email" name="email" defaultValue={user?.email || 'tu@minurulfalah.sch.id'} required />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-muted-foreground">Password Baru (Opsional)</label>
                                    <div className="relative">
                                        <Input
                                            type={showProfilePassword ? 'text' : 'password'}
                                            name="password_baru"
                                            placeholder="Kosongkan jika tidak diubah"
                                            className="pr-10"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowProfilePassword((prev) => !prev)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        >
                                            {showProfilePassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="sm:col-span-2">
                                    <Button type="submit" className="rounded-xl">
                                        Simpan Profile
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                )}

                {activeTab === 'tagihan' && (
                <Card className="border-black/5 shadow-sm">
                    <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-base font-extrabold">
                                <PlusCircle className="size-4 text-primary" />
                                Tetapkan Tagihan Baru
                            </CardTitle>
                            <CardDescription>
                                Terbitkan tagihan SPP atau LKS. Siswa berstatus yatim otomatis dibebaskan.
                            </CardDescription>
                        </div>
                        <div className="text-xs font-semibold text-primary">
                            Rekening Resmi: {setting.bank_name || 'Bank BRI'} {setting.bank_account_no || '-'} (a.n.{' '}
                            {setting.bank_account_name || 'MI Nurul Falah'})
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
                            <Info className="mt-0.5 size-4 shrink-0 text-emerald-700" />
                            <div>
                                <strong>Ketentuan Otomatis:</strong> Sistem otomatis mengecualikan siswa berstatus{' '}
                                <strong>Siswa Yatim (Bebas Bayar)</strong> dari penerbitan tagihan.
                            </div>
                        </div>

                        <form method="POST" action="/admin/tagihan/generate" className="space-y-5">
                            <input type="hidden" name="_token" value={csrfToken} />

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div className="space-y-1.5">
                                    <label htmlFor="category_id">Jenis Tagihan</label>
                                    <input type="hidden" name="category_id" value={String(categoryId || '')} />
                                    <Select
                                        value={String(categoryId || '')}
                                        onValueChange={(v) => handleCategoryChange(v)}
                                    >
                                        <SelectTrigger id="category_id" className="h-10 w-full rounded-xl">
                                            <SelectValue placeholder="Pilih Jenis Tagihan" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map((c) => (
                                                <SelectItem key={c.id} value={String(c.id)}>
                                                    {c.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="month">Bulan / Periode Tagihan</label>
                                    <input type="hidden" name="month" value={month ? String(month) : ''} />
                                    <Select
                                        value={month ? String(month) : 'none'}
                                        onValueChange={(v) => setMonth(v === 'none' ? '' : v)}
                                    >
                                        <SelectTrigger id="month" className="h-10 w-full rounded-xl">
                                            <SelectValue placeholder="-- Sekali / Tanpa Bulan --" />
                                        </SelectTrigger>
                                        <SelectContent className="max-h-64">
                                            <SelectItem value="none">-- Sekali / Tanpa Bulan --</SelectItem>
                                            {MONTHS.map((m) => (
                                                <SelectItem key={m.value} value={String(m.value)}>
                                                    {m.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="year">Tahun Tagihan</label>
                                    <Input
                                        id="year"
                                        name="year"
                                        type="number"
                                        value={year}
                                        onChange={(e) => setYear(e.target.value)}
                                        className="rounded-xl"
                                        required
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="target_type">Target Penerima Tagihan</label>
                                    <input type="hidden" name="target_type" value={targetType} />
                                    <Select value={targetType} onValueChange={setTargetType}>
                                        <SelectTrigger id="target_type" className="h-10 w-full rounded-xl">
                                            <SelectValue placeholder="Pilih Target" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="class">Per Kelas Tertentu</SelectItem>
                                            <SelectItem value="all">Semua Siswa</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {targetType === 'class' && (
                                    <div className="space-y-1.5">
                                        <label htmlFor="class_id">Pilih Kelas</label>
                                        <input type="hidden" name="class_id" value={String(selectedClassId || '')} />
                                        <Select
                                            value={String(selectedClassId || '')}
                                            onValueChange={(v) => handleClassChange(v)}
                                        >
                                            <SelectTrigger id="class_id" className="h-10 w-full rounded-xl">
                                                <SelectValue placeholder="Pilih Kelas" />
                                            </SelectTrigger>
                                            <SelectContent className="max-h-64">
                                                {classes.map((c) => (
                                                    <SelectItem key={c.id} value={String(c.id)}>
                                                        {String(c.name).toLowerCase().startsWith('kelas') ? c.name : `Kelas ${c.name}`}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}

                                <div className="space-y-1.5">
                                    <label htmlFor="amount">Nominal (Rp)</label>
                                    <Input
                                        id="amount"
                                        name="amount"
                                        type="number"
                                        min="0"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="rounded-xl"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Checklist Siswa per Kelas */}
                            {targetType === 'class' && (
                                <div className="space-y-3 rounded-2xl border border-black/10 bg-muted/20 p-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <h4 className="text-sm font-bold text-foreground">
                                                Pilih Siswa Penerima Tagihan
                                            </h4>
                                            <p className="text-xs text-muted-foreground">
                                                {selectedStudentIds.length} dari{' '}
                                                {classStudents.filter((s) => !s.is_yatim).length} siswa dipilih
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-8 rounded-lg text-xs"
                                                onClick={selectAllInClass}
                                            >
                                                <CheckSquare className="mr-1 size-3.5" />
                                                Pilih Semua
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-8 rounded-lg text-xs"
                                                onClick={deselectAllInClass}
                                            >
                                                <Square className="mr-1 size-3.5" />
                                                Batal Semua
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                                        {classStudents.length === 0 ? (
                                            <p className="col-span-full py-4 text-center text-xs text-muted-foreground">
                                                Belum ada siswa di kelas ini.
                                            </p>
                                        ) : (
                                            classStudents.map((s) => {
                                                const checked = selectedStudentIds.includes(s.id);
                                                return (
                                                    <label
                                                        key={s.id}
                                                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-2.5 text-xs transition-colors ${
                                                            s.is_yatim
                                                                ? 'cursor-not-allowed border-sky-200 bg-sky-50/50 opacity-70'
                                                                : checked
                                                                ? 'border-primary bg-[#E8F5E9]'
                                                                : 'border-black/5 bg-white hover:bg-muted/40'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <input
                                                                type="checkbox"
                                                                name="student_ids[]"
                                                                value={s.id}
                                                                disabled={s.is_yatim}
                                                                checked={!s.is_yatim && checked}
                                                                onChange={() => toggleStudent(s.id)}
                                                                className="size-4 rounded border-gray-300"
                                                            />
                                                            <div className="min-w-0">
                                                                <p className="truncate font-bold text-foreground">
                                                                    {s.name}
                                                                </p>
                                                                <p className="text-[11px] text-muted-foreground">
                                                                    NIS: {s.nis}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        {s.is_yatim && (
                                                            <Badge
                                                                variant="outline"
                                                                className="shrink-0 border-sky-200 bg-sky-50 text-[10px] text-sky-700"
                                                            >
                                                                Bebas Bayar
                                                            </Badge>
                                                        )}
                                                    </label>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                            )}

                            <Button type="submit" className="rounded-xl px-6">
                                Terbitkan Tagihan
                            </Button>
                        </form>
                    </CardContent>
                </Card>
                )}

                {activeTab === 'setting' && (
                <>
                {/* Pengaturan Sekolah & Nominal Default */}
                <Card className="border-black/5 shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base font-extrabold">
                            <Settings className="size-4 text-primary" />
                            Pengaturan Sekolah & Nominal Default
                        </CardTitle>
                        <CardDescription>
                            Sinkronisasi nama sekolah, rekening resmi, dan nominal default SPP/LKS.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form method="POST" action="/admin/pengaturan" className="space-y-4">
                            <input type="hidden" name="_token" value={csrfToken} />
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label htmlFor="school_name">Nama Sekolah</label>
                                    <Input
                                        id="school_name"
                                        name="school_name"
                                        defaultValue={setting.school_name || 'MI Nurul Falah'}
                                        className="rounded-xl"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label htmlFor="academic_year">Tahun Ajaran</label>
                                    <Input
                                        id="academic_year"
                                        name="academic_year"
                                        defaultValue={setting.academic_year || '2026 / 2027'}
                                        className="rounded-xl"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label htmlFor="bank_name">Nama Bank</label>
                                    <Input
                                        id="bank_name"
                                        name="bank_name"
                                        defaultValue={setting.bank_name || 'Bank BRI'}
                                        className="rounded-xl"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label htmlFor="bank_account_no">Nomor Rekening</label>
                                    <Input
                                        id="bank_account_no"
                                        name="bank_account_no"
                                        defaultValue={setting.bank_account_no || ''}
                                        className="rounded-xl"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label htmlFor="bank_account_name">Atas Nama Rekening</label>
                                    <Input
                                        id="bank_account_name"
                                        name="bank_account_name"
                                        defaultValue={setting.bank_account_name || 'MI Nurul Falah'}
                                        className="rounded-xl"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <label htmlFor="default_spp">Default SPP (Rp)</label>
                                        <Input
                                            id="default_spp"
                                            name="default_spp"
                                            type="number"
                                            defaultValue={setting.default_spp ?? 55000}
                                            className="rounded-xl"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label htmlFor="default_lks">Default LKS (Rp)</label>
                                        <Input
                                            id="default_lks"
                                            name="default_lks"
                                            type="number"
                                            defaultValue={setting.default_lks ?? 150000}
                                            className="rounded-xl"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                            <Button type="submit" variant="outline" className="rounded-xl">
                                Simpan Pengaturan Sekolah
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Ganti Password Admin */}
                <Card className="border-black/5 shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base font-extrabold">
                            <KeyRound className="size-4 text-primary" />
                            Ganti Kata Sandi Admin
                        </CardTitle>
                        <CardDescription>
                            Ubah kata sandi default admin (<code className="text-xs">minurulfalahadmin</code>) demi
                            keamanan akun.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form method="POST" action="/password/update" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <input type="hidden" name="_token" value={csrfToken} />
                            <div className="space-y-1.5">
                                <label htmlFor="password_lama">Kata Sandi Lama</label>
                                <Input
                                    id="password_lama"
                                    name="password_lama"
                                    type="password"
                                    required
                                    className="rounded-xl"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label htmlFor="password_baru">Kata Sandi Baru</label>
                                <Input
                                    id="password_baru"
                                    name="password_baru"
                                    type="password"
                                    minLength={6}
                                    required
                                    className="rounded-xl"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label htmlFor="password_baru_confirmation">Konfirmasi Kata Sandi Baru</label>
                                <Input
                                    id="password_baru_confirmation"
                                    name="password_baru_confirmation"
                                    type="password"
                                    minLength={6}
                                    required
                                    className="rounded-xl"
                                />
                            </div>
                            <div className="sm:col-span-3">
                                <Button type="submit" variant="outline" className="rounded-xl">
                                    Perbarui Kata Sandi
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Manajemen Akun Admin */}
                <Card className="border-black/5 shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base font-extrabold">
                            <ShieldCheck className="size-4 text-primary" />
                            Manajemen Akun Admin
                        </CardTitle>
                        <CardDescription>
                            Tambah atau hapus akun administrator (TU / Bendahara) yang memiliki akses ke panel admin.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Daftar Admin */}
                        <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-foreground">Daftar Admin Terdaftar ({admins.length})</h4>
                            <div className="divide-y divide-black/5 rounded-xl border border-black/10 bg-muted/20">
                                {admins.map((adm) => {
                                    const isSelf = Number(adm.id) === Number(user?.id);
                                    return (
                                        <div key={adm.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                                            <div className="space-y-0.5">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-sm">{adm.name}</span>
                                                    <Badge variant="secondary" className="text-[11px]">
                                                        @{adm.username}
                                                    </Badge>
                                                    {isSelf && (
                                                        <Badge className="text-[11px]">Anda</Badge>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    {adm.email || 'Tanpa email'} • {adm.phone || 'Tanpa no. telepon'}
                                                </p>
                                            </div>
                                            {!isSelf && admins.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setDeleteAdminTarget(adm)}
                                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive rounded-lg"
                                                >
                                                    <Trash2 className="size-4 mr-1" />
                                                    Hapus
                                                </Button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Form Tambah Admin Baru */}
                        <form method="POST" action="/admin/pengguna-admin" className="space-y-4 border-t border-black/5 pt-4">
                            <input type="hidden" name="_token" value={csrfToken} />
                            <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                <UserPlus className="size-4 text-primary" />
                                Tambah Admin Baru
                            </h4>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                <div className="space-y-1.5">
                                    <label htmlFor="admin_nama">Nama Lengkap</label>
                                    <Input
                                        id="admin_nama"
                                        name="nama"
                                        type="text"
                                        placeholder="Contoh: Admin TU 3"
                                        required
                                        className="rounded-xl"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label htmlFor="admin_username">Username</label>
                                    <Input
                                        id="admin_username"
                                        name="nama_pengguna"
                                        type="text"
                                        placeholder="Contoh: admin_tu3"
                                        minLength={3}
                                        required
                                        className="rounded-xl"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label htmlFor="admin_password">Kata Sandi</label>
                                    <Input
                                        id="admin_password"
                                        name="kata_sandi"
                                        type="password"
                                        placeholder="Minimal 6 karakter"
                                        minLength={6}
                                        required
                                        className="rounded-xl"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label htmlFor="admin_email">Email (Opsional)</label>
                                    <Input
                                        id="admin_email"
                                        name="email"
                                        type="email"
                                        placeholder="admin@sekolah.sch.id"
                                        className="rounded-xl"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label htmlFor="admin_telepon">No. Telepon (Opsional)</label>
                                    <Input
                                        id="admin_telepon"
                                        name="telepon"
                                        type="text"
                                        placeholder="0812xxxxxxxx"
                                        className="rounded-xl"
                                    />
                                </div>
                            </div>
                            <Button type="submit" className="rounded-xl">
                                <UserPlus className="size-4 mr-2" />
                                Tambah Admin
                            </Button>
                        </form>
                    </CardContent>
                </Card>
                </>
                )}
            </div>

            {/* Dialog Konfirmasi Hapus Akun Admin */}
            <Dialog open={Boolean(deleteAdminTarget)} onOpenChange={(open) => !open && setDeleteAdminTarget(null)}>
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Akun Admin</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus akun admin{' '}
                            <span className="font-semibold text-foreground">
                                {deleteAdminTarget?.name} (@{deleteAdminTarget?.username})
                            </span>
                            ?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteAdminTarget(null)}
                            className="rounded-xl"
                        >
                            Batal
                        </Button>
                        {deleteAdminTarget && (
                            <form method="POST" action={`/admin/pengguna-admin/${deleteAdminTarget.id}`}>
                                <input type="hidden" name="_token" value={csrfToken} />
                                <input type="hidden" name="_method" value="DELETE" />
                                <Button type="submit" variant="destructive" className="w-full rounded-xl sm:w-auto">
                                    Ya, Hapus Admin
                                </Button>
                            </form>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
