import React, { useState } from 'react';
import { GraduationCap, Plus, Users } from 'lucide-react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

export function AdminKelasPage({ user, kpi = {}, classes = [], success, errors, csrfToken }) {
    const [openAdd, setOpenAdd] = useState(false);

    return (
        <AdminLayout
            currentPage="admin.kelas"
            user={user}
            csrfToken={csrfToken}
            success={success}
            errors={errors}
        >
            {/* 4 Summary Cards */}
            <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Card>
                    <CardContent className="p-5">
                        <p className="text-xs font-bold text-muted-foreground">Total Kelas</p>
                        <p className="mt-2 text-2xl font-extrabold text-foreground">
                            {kpi.total_kelas ?? 0} Kelas
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-5">
                        <p className="text-xs font-bold text-muted-foreground">Total Siswa</p>
                        <p className="mt-2 text-2xl font-extrabold text-foreground">
                            {kpi.total_siswa ?? 0} Siswa
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-5">
                        <p className="text-xs font-bold text-muted-foreground">Lunas</p>
                        <p className="mt-2 text-2xl font-extrabold text-emerald-700">
                            {kpi.lunas ?? 0} Siswa
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-5">
                        <p className="text-xs font-bold text-muted-foreground">Belum / Sebagian</p>
                        <p className="mt-2 text-2xl font-extrabold text-red-600">
                            {kpi.belum_sebagian ?? 0} Siswa
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-foreground">Daftar Kelas</h2>
                <Button type="button" size="sm" onClick={() => setOpenAdd(true)}>
                    <Plus className="size-4" />
                    <span>Tambah Kelas</span>
                </Button>
            </div>

            {/* Class Cards Grid */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {classes.map((cls) => (
                    <Card key={cls.id}>
                        <CardContent className="p-5">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-lg font-extrabold text-foreground">
                                        Kelas {cls.name}
                                    </h3>
                                    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                                        <Users className="size-3.5" />
                                        <span>{cls.total_siswa} siswa terdaftar</span>
                                    </p>
                                </div>
                                <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-primary">
                                    <GraduationCap className="size-4" />
                                </span>
                            </div>

                            <div className="mt-4">
                                <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                                    <span className="text-muted-foreground">Lunas</span>
                                    <span className="text-foreground">{cls.percentage}%</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-muted">
                                    <div
                                        className="h-full rounded-full bg-primary transition-all"
                                        style={{ width: `${cls.percentage}%` }}
                                    />
                                </div>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold">
                                <span className="flex items-center gap-1 text-emerald-700">
                                    <span className="size-2 rounded-full bg-emerald-600" />
                                    Lunas: {cls.lunas}
                                </span>
                                <span className="flex items-center gap-1 text-amber-700">
                                    <span className="size-2 rounded-full bg-amber-500" />
                                    Sebagian: {cls.sebagian}
                                </span>
                                <span className="flex items-center gap-1 text-red-600">
                                    <span className="size-2 rounded-full bg-red-500" />
                                    Belum: {cls.belum}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Ringkasan Per Kelas Table */}
            <Card>
                <CardHeader className="border-b">
                    <CardTitle>Ringkasan Per Kelas</CardTitle>
                </CardHeader>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Kelas</TableHead>
                            <TableHead>Total Siswa</TableHead>
                            <TableHead>Lunas</TableHead>
                            <TableHead>Sebagian</TableHead>
                            <TableHead>Belum Bayar</TableHead>
                            <TableHead>Progress</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {classes.map((cls) => (
                            <TableRow key={cls.id}>
                                <TableCell className="font-extrabold">Kelas {cls.name}</TableCell>
                                <TableCell>{cls.total_siswa}</TableCell>
                                <TableCell className="font-bold text-emerald-700">
                                    {cls.lunas}
                                </TableCell>
                                <TableCell className="font-bold text-amber-700">
                                    {cls.sebagian}
                                </TableCell>
                                <TableCell className="font-bold text-red-600">{cls.belum}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2.5">
                                        <div className="h-2 w-24 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className="h-full rounded-full bg-primary"
                                                style={{ width: `${cls.percentage}%` }}
                                            />
                                        </div>
                                        <span className="text-xs font-bold">{cls.percentage}%</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>

            <Dialog open={openAdd} onOpenChange={setOpenAdd}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Tambah Kelas Baru</DialogTitle>
                    </DialogHeader>
                    <form method="POST" action="/admin/kelas" className="flex flex-col gap-4">
                        <input type="hidden" name="_token" value={csrfToken} />
                        <div>
                            <label className="mb-1 block text-xs font-bold">Nama Kelas *</label>
                            <Input name="name" placeholder="Contoh: 1 B" required />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpenAdd(false)}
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
