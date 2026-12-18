import React, { useMemo, useState } from 'react';
import {
    Users,
    Search,
    KeyRound,
    Trash2,
    UserCheck,
    X,
} from 'lucide-react';
import { AdminLayout } from '@/components/AdminLayout';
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

export function AdminOrangTuaPage({
    user,
    setting = {},
    parents = [],
    success,
    errors,
    csrfToken,
}) {
    const [searchQuery, setSearchQuery] = useState('');
    const [resetTarget, setResetTarget] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const filteredParents = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return parents;
        return parents.filter((p) => {
            const matchParent =
                (p.name || '').toLowerCase().includes(q) ||
                (p.username || '').toLowerCase().includes(q) ||
                (p.email || '').toLowerCase().includes(q) ||
                (p.phone || '').toLowerCase().includes(q);
            const matchChild = (p.children || []).some(
                (c) =>
                    (c.name || '').toLowerCase().includes(q) ||
                    (c.nisn || '').toLowerCase().includes(q)
            );
            return matchParent || matchChild;
        });
    }, [parents, searchQuery]);

    return (
        <AdminLayout
            user={user}
            setting={setting}
            currentPage="admin.orang-tua"
            pageTitle="Data Orang Tua"
            success={success}
            errors={errors}
            csrfToken={csrfToken}
        >
            <div className="space-y-6">
                {/* Modal/Form Reset Password */}
                {resetTarget && (
                    <Card className="border-primary/30 bg-primary/5 shadow-sm">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between gap-2">
                                <CardTitle className="flex items-center gap-2 text-base font-extrabold">
                                    <KeyRound className="size-4 text-primary" />
                                    Reset Kata Sandi: {resetTarget.name} (@{resetTarget.username})
                                </CardTitle>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setResetTarget(null)}
                                    className="rounded-lg"
                                >
                                    <X className="size-4" />
                                </Button>
                            </div>
                            <CardDescription>
                                Masukkan kata sandi baru untuk akun orang tua ini (minimal 6 karakter).
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form
                                method="POST"
                                action={`/admin/orang-tua/${resetTarget.id}/reset-password`}
                                className="flex flex-col gap-3 sm:flex-row sm:items-end"
                            >
                                <input type="hidden" name="_token" value={csrfToken} />
                                <div className="flex-1 space-y-1.5">
                                    <label htmlFor="reset_kata_sandi" className="text-sm font-medium">
                                        Kata Sandi Baru
                                    </label>
                                    <Input
                                        id="reset_kata_sandi"
                                        name="kata_sandi"
                                        type="password"
                                        minLength={6}
                                        required
                                        placeholder="Minimal 6 karakter"
                                        className="rounded-xl bg-white"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <Button type="submit" className="rounded-xl">
                                        Simpan Password Baru
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setResetTarget(null)}
                                        className="rounded-xl"
                                    >
                                        Batal
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                )}

                {/* Daftar Akun Orang Tua */}
                <Card className="border-black/5 shadow-sm">
                    <CardHeader>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-base font-extrabold">
                                    <UserCheck className="size-4 text-primary" />
                                    Daftar Akun Orang Tua ({filteredParents.length})
                                </CardTitle>
                                <CardDescription>
                                    Kelola akun orang tua/wali murid: reset kata sandi atau hapus akun.
                                </CardDescription>
                            </div>
                            <div className="relative w-full sm:w-72">
                                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari nama, username, atau anak..."
                                    className="rounded-xl pl-9"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {filteredParents.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-black/10 py-12 text-center">
                                <Users className="mb-2 size-8 text-muted-foreground/50" />
                                <p className="text-sm font-medium text-muted-foreground">
                                    {searchQuery
                                        ? 'Tidak ada akun orang tua yang cocok dengan pencarian.'
                                        : 'Belum ada akun orang tua yang terdaftar.'}
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-black/5 rounded-xl border border-black/10 bg-muted/10">
                                {filteredParents.map((parent) => (
                                    <div
                                        key={parent.id}
                                        className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-semibold text-sm text-foreground">
                                                    {parent.name}
                                                </span>
                                                <Badge variant="secondary" className="text-[11px]">
                                                    @{parent.username}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {parent.email || 'Tanpa email'} • {parent.phone || 'Tanpa no. telepon'}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                                <span className="text-xs font-medium text-muted-foreground">
                                                    Siswa terhubung:
                                                </span>
                                                {parent.children && parent.children.length > 0 ? (
                                                    parent.children.map((child) => (
                                                        <Badge
                                                            key={child.id}
                                                            variant="outline"
                                                            className="text-[11px] bg-white"
                                                        >
                                                            {child.name} ({child.class_name})
                                                        </Badge>
                                                    ))
                                                ) : (
                                                    <span className="text-xs italic text-muted-foreground">
                                                        Belum ada siswa terhubung
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setResetTarget(parent)}
                                                className="rounded-lg"
                                            >
                                                <KeyRound className="mr-1.5 size-3.5" />
                                                Reset Password
                                            </Button>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setDeleteTarget(parent)}
                                                className="rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                <Trash2 className="mr-1.5 size-3.5" />
                                                Hapus
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Dialog Konfirmasi Hapus Akun Orang Tua */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Akun Orang Tua</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus akun{' '}
                            <span className="font-semibold text-foreground">
                                {deleteTarget?.name} (@{deleteTarget?.username})
                            </span>
                            ? Siswa yang terhubung akan dilepas tautannya.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteTarget(null)}
                            className="rounded-xl"
                        >
                            Batal
                        </Button>
                        {deleteTarget && (
                            <form method="POST" action={`/admin/orang-tua/${deleteTarget.id}`}>
                                <input type="hidden" name="_token" value={csrfToken} />
                                <input type="hidden" name="_method" value="DELETE" />
                                <Button type="submit" variant="destructive" className="w-full rounded-xl sm:w-auto">
                                    Ya, Hapus Akun
                                </Button>
                            </form>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
