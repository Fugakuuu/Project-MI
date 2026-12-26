import React, { useMemo, useState } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    GraduationCap,
    Users,
    CheckCircle2,
    HeartHandshake,
} from 'lucide-react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';

export function AdminSiswaPage({
    user,
    setting,
    students = [],
    classSummaries = [],
    classes = [],
    parents = [],
    filters = {},
    success,
    errors,
    csrfToken,
}) {
    const [searchQuery, setSearchQuery] = useState(filters.q || '');
    const [selectedClassId, setSelectedClassId] = useState(filters.kelas ? String(filters.kelas) : '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [showResetDialog, setShowResetDialog] = useState(false);
    const [showImportDialog, setShowImportDialog] = useState(false);

    const [studentModalOpen, setStudentModalOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [classModalOpen, setClassModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const [formData, setFormData] = useState({
        nis: '',
        name: '',
        class_id: classes[0]?.id ? String(classes[0].id) : '',
        parent_user_id: '',
        is_yatim: false,
        notes: '',
    });

    const filteredStudents = useMemo(() => {
        return students.filter((s) => {
            const matchesQuery =
                !searchQuery.trim() ||
                s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (s.nis || s.nisn || '').toLowerCase().includes(searchQuery.toLowerCase());
            const matchesClass = !selectedClassId || String(s.class_id) === String(selectedClassId);
            const matchesStatus = !selectedStatus || s.status_key === selectedStatus;
            return matchesQuery && matchesClass && matchesStatus;
        });
    }, [students, searchQuery, selectedClassId, selectedStatus]);

    const openAddStudent = () => {
        setEditingStudent(null);
        setFormData({
            nis: '',
            name: '',
            class_id: selectedClassId || (classes[0]?.id ? String(classes[0].id) : ''),
            parent_user_id: '',
            is_yatim: false,
            notes: '',
        });
        setStudentModalOpen(true);
    };

    const openEditStudent = (student) => {
        setEditingStudent(student);
        setFormData({
            nis: student.nis || student.nisn || '',
            name: student.name || '',
            class_id: student.class_id ? String(student.class_id) : '',
            parent_user_id: student.parent_user_id ? String(student.parent_user_id) : '',
            is_yatim: Boolean(student.is_yatim),
            notes: student.notes || '',
        });
        setStudentModalOpen(true);
    };

    const getStatusBadge = (student) => {
        if (student.status_key === 'free' || student.is_yatim) {
            return (
                <Badge variant="outline" className="border-sky-200 bg-sky-50 text-sky-700">
                    Bebas Bayar
                </Badge>
            );
        }
        if (student.status_key === 'paid') {
            return (
                <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
                    Lunas
                </Badge>
            );
        }
        if (student.status_key === 'partial') {
            return (
                <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700">
                    Sebagian
                </Badge>
            );
        }
        return (
            <Badge variant="outline" className="border-rose-200 bg-rose-50 text-rose-700">
                Belum Bayar
            </Badge>
        );
    };

    return (
        <AdminLayout
            currentPage="admin.siswa"
            pageTitle="Data Siswa"
            user={user}
            setting={setting}
            success={success}
            errors={errors}
            csrfToken={csrfToken}
        >
            <div className="space-y-6">
                {/* Daftar Kelas (Klik untuk filter siswa) */}
                <Card className="border-black/5 shadow-sm">
                    <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-base font-extrabold">
                                <GraduationCap className="size-4 text-primary" />
                                Daftar Kelas
                            </CardTitle>
                            <CardDescription>
                                Klik salah satu kelas untuk melihat data siswa di kelas tersebut.
                            </CardDescription>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {selectedClassId && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="rounded-xl"
                                    onClick={() => setSelectedClassId('')}
                                >
                                    Tampilkan Semua Kelas
                                </Button>
                            )}
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="rounded-xl"
                                onClick={() => setClassModalOpen(true)}
                            >
                                Reset
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
                            {classSummaries.map((cls) => {
                                const isActive = String(selectedClassId) === String(cls.id);
                                return (
                                    <button
                                        key={cls.id}
                                        type="button"
                                        onClick={() =>
                                            setSelectedClassId(isActive ? '' : String(cls.id))
                                        }
                                        className={cn(
                                            'flex flex-col rounded-2xl border p-4 text-left transition-all',
                                            isActive
                                                ? 'border-primary bg-[#E8F5E9] ring-2 ring-primary/20'
                                                : 'border-black/5 bg-muted/30 hover:border-primary/40 hover:bg-muted/50'
                                        )}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-base font-extrabold text-foreground">
                                                Kelas {cls.name}
                                            </span>
                                            <Users className="size-4 text-primary" />
                                        </div>
                                        <p className="mt-2 text-xs font-semibold text-muted-foreground">
                                            {cls.total_students} Siswa
                                        </p>
                                        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                                            <span className="text-emerald-700">{cls.paid_students} Lunas</span>
                                            {cls.free_students > 0 && (
                                                <span className="text-sky-700">· {cls.free_students} Bebas</span>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Tabel Data Siswa */}
                <Card className="border-black/5 shadow-sm">
                    <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="text-base font-extrabold">
                                Data Siswa{' '}
                                {selectedClassId
                                    ? `— Kelas ${classes.find((c) => String(c.id) === String(selectedClassId))?.name || ''}`
                                    : '(Semua Kelas)'}
                            </CardTitle>
                            <CardDescription>
                                Kelola data siswa, status yatim (Bebas Bayar), dan wali murid.
                            </CardDescription>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                className="w-fit rounded-xl"
                                onClick={() => setShowImportDialog(true)}
                            >
                                Import Excel/CSV
                            </Button>
                            <Button type="button" className="w-fit rounded-xl" onClick={openAddStudent}>
                                <Plus className="mr-1.5 size-4" />
                                Tambah Siswa
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari nama siswa atau NIS..."
                                    className="rounded-xl pl-9"
                                />
                            </div>
                            <Select value={selectedStatus || 'all'} onValueChange={(v) => setSelectedStatus(v === 'all' ? '' : v)}>
                                <SelectTrigger className="h-10 w-full min-w-[165px] rounded-xl sm:w-[180px]">
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    <SelectItem value="paid">Lunas</SelectItem>
                                    <SelectItem value="free">Bebas Bayar (Yatim)</SelectItem>
                                    <SelectItem value="partial">Sebagian</SelectItem>
                                    <SelectItem value="unpaid">Belum Bayar</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>NIS</TableHead>
                                        <TableHead>Nama Siswa</TableHead>
                                        <TableHead>Kelas</TableHead>
                                        <TableHead>Wali Murid</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Sisa Tagihan</TableHead>
                                        <TableHead className="text-right">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredStudents.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">
                                                Tidak ada data siswa yang sesuai.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredStudents.map((s) => (
                                            <TableRow key={s.id}>
                                                <TableCell className="font-mono text-sm font-bold text-foreground">
                                                    {s.nis || s.nisn}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-bold uppercase text-foreground">{s.name}</div>
                                                    {s.is_yatim && (
                                                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700">
                                                            <HeartHandshake className="size-3" />
                                                            Siswa Yatim
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell>{s.class_name}</TableCell>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {s.parent_name}
                                                </TableCell>
                                                <TableCell>{getStatusBadge(s)}</TableCell>
                                                <TableCell className="text-right font-semibold">
                                                    {s.is_yatim ? 'Rp 0' : formatRupiah(s.sisa)}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-1.5">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 rounded-lg px-2.5"
                                                            onClick={() => openEditStudent(s)}
                                                        >
                                                            <Pencil className="size-3.5" />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 rounded-lg border-rose-200 px-2.5 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                                            onClick={() => setDeleteTarget(s)}
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Modal Tambah / Edit Siswa */}
            <Dialog open={studentModalOpen} onOpenChange={setStudentModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{editingStudent ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}</DialogTitle>
                        <DialogDescription>
                            Lengkapi data siswa dengan NIS yang valid.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        method="POST"
                        action={editingStudent ? `/admin/siswa/${editingStudent.id}` : '/admin/siswa'}
                        className="space-y-4"
                    >
                        <input type="hidden" name="_token" value={csrfToken} />
                        <div className="space-y-1.5">
                            <label htmlFor="nis">NIS</label>
                            <Input
                                id="nis"
                                name="nis"
                                value={formData.nis}
                                onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
                                required
                                placeholder="Contoh: 12345678910"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="name">Nama Lengkap</label>
                            <Input
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                                placeholder="Nama lengkap siswa"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="class_id">Kelas</label>
                            <input type="hidden" name="class_id" value={String(formData.class_id || '')} />
                            <Select
                                value={String(formData.class_id || '')}
                                onValueChange={(v) => setFormData({ ...formData, class_id: v })}
                            >
                                <SelectTrigger id="class_id" className="h-10 w-full rounded-md">
                                    <SelectValue placeholder="Pilih Kelas" />
                                </SelectTrigger>
                                <SelectContent className="max-h-64">
                                    {classes.map((c) => (
                                        <SelectItem key={c.id} value={String(c.id)}>
                                            {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="parent_user_id">Wali Murid (Opsional)</label>
                            <input type="hidden" name="parent_user_id" value={formData.parent_user_id ? String(formData.parent_user_id) : ''} />
                            <Select
                                value={formData.parent_user_id ? String(formData.parent_user_id) : 'none'}
                                onValueChange={(v) => setFormData({ ...formData, parent_user_id: v === 'none' ? '' : v })}
                            >
                                <SelectTrigger id="parent_user_id" className="h-10 w-full rounded-md">
                                    <SelectValue placeholder="-- Belum Ditautkan --" />
                                </SelectTrigger>
                                <SelectContent className="max-h-64">
                                    <SelectItem value="none">-- Belum Ditautkan --</SelectItem>
                                    {parents.map((p) => (
                                        <SelectItem key={p.id} value={String(p.id)}>
                                            {p.name} ({p.username})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center gap-2">
                            <input
                                id="is_yatim"
                                name="is_yatim"
                                type="checkbox"
                                value="1"
                                checked={formData.is_yatim}
                                onChange={(e) => setFormData({ ...formData, is_yatim: e.target.checked })}
                                className="size-4 rounded border-gray-300"
                            />
                            <label htmlFor="is_yatim" className="cursor-pointer font-semibold">
                                Siswa Yatim (Otomatis Bebas Bayar)
                            </label>
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="notes">Catatan (Opsional)</label>
                            <Input
                                id="notes"
                                name="notes"
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Catatan tambahan"
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setStudentModalOpen(false)}>
                                Batal
                            </Button>
                            <Button type="submit">Simpan</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Reset Data Kelas / Tahun Ajaran */}
            <Dialog open={classModalOpen} onOpenChange={setClassModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Reset Data Kelas</DialogTitle>
                        <DialogDescription>
                            Pilih tindakan untuk mengelola data kelas per tahun ajaran.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <form method="POST" action="/admin/siswa/reset" className="rounded-xl border border-red-200 bg-red-50/50 p-4">
                            <input type="hidden" name="_token" value={csrfToken} />
                            <p className="text-sm font-extrabold text-red-900">Hapus Data</p>
                            <p className="mt-1 text-xs text-red-700">
                                Menghapus seluruh data siswa untuk memulai tahun ajaran baru.
                            </p>
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                className="mt-3"
                                onClick={() => setShowResetDialog(true)}
                            >
                                Hapus Data Siswa
                            </Button>
                        </form>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Modal Import Siswa */}
            <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Import Data Siswa</DialogTitle>
                        <DialogDescription>
                            Upload file XLSX atau CSV dengan urutan kolom: <strong>NIS</strong>, <strong>NAMA SISWA</strong>, <strong>KELAS</strong>, <strong>STATUS YATIM</strong> (Ya/Tidak).
                        </DialogDescription>
                    </DialogHeader>
                    <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs">
                        <a
                            href="/template-import-siswa.xlsx"
                            download
                            className="font-semibold text-primary underline hover:no-underline"
                        >
                            Download Template Excel (.xlsx)
                        </a>{' '}
                        <span className="text-muted-foreground">untuk format yang sudah rapi.</span>
                    </div>
                    <form
                        method="POST"
                        action="/admin/siswa/import"
                        encType="multipart/form-data"
                        className="space-y-4"
                    >
                        <input type="hidden" name="_token" value={csrfToken} />
                        <Input type="file" name="file" accept=".xlsx,.csv,.txt" required />
                        <DialogFooter className="gap-2 sm:gap-0">
                            <Button type="button" variant="outline" onClick={() => setShowImportDialog(false)}>
                                Batal
                            </Button>
                            <Button type="submit">Import Data</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Hapus Siswa */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Hapus Data Siswa?</DialogTitle>
                        <DialogDescription>
                            Anda yakin ingin menghapus <strong>{deleteTarget?.name}</strong> (NIS:{' '}
                            {deleteTarget?.nis || deleteTarget?.nisn})? Data tagihan dan pembayaran siswa ini
                            juga akan dihapus.
                        </DialogDescription>
                    </DialogHeader>
                    <form method="POST" action={deleteTarget ? `/admin/siswa/${deleteTarget.id}` : '#'}>
                        <input type="hidden" name="_token" value={csrfToken} />
                        <input type="hidden" name="_method" value="DELETE" />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
                                Batal
                            </Button>
                            <Button type="submit" variant="destructive">
                                Hapus Siswa
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Dialog Konfirmasi Reset Data Siswa */}
            <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Reset Semua Data Siswa</DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus seluruh data siswa beserta tagihan dan pembayarannya? Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowResetDialog(false)}
                            className="rounded-xl"
                        >
                            Batal
                        </Button>
                        <form method="POST" action="/admin/siswa/reset">
                            <input type="hidden" name="_token" value={csrfToken} />
                            <Button type="submit" variant="destructive" className="w-full rounded-xl sm:w-auto">
                                Ya, Hapus Semua
                            </Button>
                        </form>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
