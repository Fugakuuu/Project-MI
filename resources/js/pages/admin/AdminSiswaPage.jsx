import React, { useMemo, useState } from 'react';
import { Download, Pencil, Plus, Search } from 'lucide-react';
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
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatRupiah } from '@/lib/format';

export function AdminSiswaPage({
    user,
    students = [],
    classes = [],
    parents = [],
    filters = {},
    success,
    errors,
    csrfToken,
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState(filters.q || '');
    const [kelas, setKelas] = useState(filters.kelas || '');
    const [status, setStatus] = useState(filters.status || '');

    const filteredStudents = useMemo(() => {
        const q = search.trim().toLowerCase();
        return students.filter((s) => {
            if (q && !s.name.toLowerCase().includes(q) && !String(s.nisn).toLowerCase().includes(q)) {
                return false;
            }
            if (kelas && String(s.class_id) !== String(kelas)) {
                return false;
            }
            if (status && s.status_key !== status) {
                return false;
            }
            return true;
        });
    }, [students, search, kelas, status]);

    const openCreate = () => {
        setEditing(null);
        setModalOpen(true);
    };

    const openEdit = (student) => {
        setEditing(student);
        setModalOpen(true);
    };

    const statusVariant = (key) => {
        if (key === 'paid') return 'success';
        if (key === 'partial') return 'warning';
        return 'destructive';
    };

    return (
        <AdminLayout
            currentPage="admin.siswa"
            user={user}
            csrfToken={csrfToken}
            success={success}
            errors={errors}
        >
            <Card>
                <CardContent className="p-4 sm:p-6">
                    {/* Top Filter + Action Bar */}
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
                                <option value="paid">Lunas</option>
                                <option value="partial">Sebagian</option>
                                <option value="unpaid">Belum Bayar</option>
                            </select>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={openCreate}>
                                <Plus className="size-4" />
                                <span>Tambah Siswa</span>
                            </Button>
                            <Button asChild size="sm">
                                <a href="/admin/export?type=students">
                                    <Download className="size-4" />
                                    <span>Export Excel</span>
                                </a>
                            </Button>
                        </div>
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
                                    <TableHead>Status</TableHead>
                                    <TableHead>Tagihan</TableHead>
                                    <TableHead>Terbayar</TableHead>
                                    <TableHead>Sisa</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredStudents.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={9}
                                            className="py-10 text-center text-muted-foreground"
                                        >
                                            Belum ada data siswa.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredStudents.map((s, idx) => (
                                        <TableRow key={s.id}>
                                            <TableCell className="text-muted-foreground">
                                                {idx + 1}
                                            </TableCell>
                                            <TableCell className="font-semibold text-muted-foreground">
                                                {s.nisn}
                                            </TableCell>
                                            <TableCell>
                                                <p className="font-extrabold text-foreground">
                                                    {s.name}
                                                </p>
                                                {s.is_yatim && (
                                                    <span className="text-[11px] font-bold text-amber-700">
                                                        Siswa Yatim (Bebas SPP)
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell>{s.class_name}</TableCell>
                                            <TableCell>
                                                <Badge variant={statusVariant(s.status_key)}>
                                                    {s.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{formatRupiah(s.total_tagihan)}</TableCell>
                                            <TableCell className="font-bold text-emerald-700">
                                                {formatRupiah(s.terbayar)}
                                            </TableCell>
                                            <TableCell className="font-bold text-red-600">
                                                {formatRupiah(s.sisa)}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => openEdit(s)}
                                                >
                                                    <Pencil className="size-4" />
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
                        {filteredStudents.map((s) => (
                            <div key={s.id} className="flex flex-col gap-2 py-3.5">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="font-extrabold text-foreground">{s.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            NISN {s.nisn} · Kelas {s.class_name}
                                        </p>
                                    </div>
                                    <Badge variant={statusVariant(s.status_key)}>{s.status}</Badge>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <span>Terbayar: {formatRupiah(s.terbayar)}</span>
                                    <span className="font-bold text-red-600">
                                        Sisa: {formatRupiah(s.sisa)}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => openEdit(s)}
                                    >
                                        Ubah
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="mt-4 text-xs font-semibold text-muted-foreground">
                        Menampilkan {filteredStudents.length} siswa
                    </p>
                </CardContent>
            </Card>

            {/* Add / Edit Student Modal */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editing ? 'Ubah Data Siswa' : 'Tambah Siswa Baru'}
                        </DialogTitle>
                    </DialogHeader>

                    <form
                        method="POST"
                        action={editing ? `/admin/siswa/${editing.id}` : '/admin/siswa'}
                        className="flex flex-col gap-4"
                    >
                        <input type="hidden" name="_token" value={csrfToken} />

                        <div>
                            <label className="mb-1 block text-xs font-bold">NISN *</label>
                            <Input
                                name="nisn"
                                defaultValue={editing?.nisn || ''}
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-bold">Nama Lengkap *</label>
                            <Input
                                name="name"
                                defaultValue={editing?.name || ''}
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-bold">Kelas *</label>
                            <select
                                name="class_id"
                                defaultValue={editing?.class_id || classes[0]?.id || ''}
                                required
                                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-semibold"
                            >
                                {classes.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        Kelas {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-bold">Wali Murid</label>
                            <select
                                name="parent_user_id"
                                defaultValue={editing?.parent_user_id || ''}
                                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-semibold"
                            >
                                <option value="">-- Belum dihubungkan --</option>
                                {parents.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name} ({p.username})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <label className="flex items-center gap-2.5 text-sm font-semibold">
                            <input
                                type="checkbox"
                                name="is_yatim"
                                value="1"
                                defaultChecked={Boolean(editing?.is_yatim)}
                                className="rounded border-input text-primary focus:ring-primary"
                            />
                            <span>Siswa Yatim (Bebas tagihan SPP)</span>
                        </label>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setModalOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit">Simpan</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
