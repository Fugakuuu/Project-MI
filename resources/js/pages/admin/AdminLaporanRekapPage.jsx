import React from 'react';
import { Download } from 'lucide-react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

export function AdminLaporanRekapPage({ user, classes = [], success, errors, csrfToken }) {
    return (
        <AdminLayout
            currentPage="admin.laporan-rekap"
            user={user}
            csrfToken={csrfToken}
            success={success}
            errors={errors}
        >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex rounded-xl border bg-white p-1 shadow-xs">
                    <a
                        href="/admin/laporan/keuangan"
                        className="rounded-lg px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground"
                    >
                        Laporan Keuangan
                    </a>
                    <a
                        href="/admin/laporan/rekap"
                        className="rounded-lg bg-[#E8F5E9] px-4 py-2 text-xs font-extrabold text-primary"
                    >
                        Rekap Pembayaran
                    </a>
                </div>

                <Button asChild size="sm">
                    <a href="/admin/export?type=rekap">
                        <Download className="size-4" />
                        <span>Export Excel</span>
                    </a>
                </Button>
            </div>

            <Card>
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
        </AdminLayout>
    );
}
