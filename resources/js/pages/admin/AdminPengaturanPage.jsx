import React from 'react';
import { ReceiptText, Save } from 'lucide-react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function AdminPengaturanPage({
    user,
    setting = {},
    categories = [],
    success,
    errors,
    csrfToken,
}) {
    return (
        <AdminLayout
            currentPage="admin.pengaturan"
            user={user}
            csrfToken={csrfToken}
            success={success}
            errors={errors}
        >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* School Settings */}
                <Card className="lg:col-span-7">
                    <CardHeader>
                        <CardTitle>Pengaturan Sekolah & Rekening</CardTitle>
                        <CardDescription>
                            Informasi ini ditampilkan pada portal pembayaran wali murid.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form method="POST" action="/admin/pengaturan" className="flex flex-col gap-4">
                            <input type="hidden" name="_token" value={csrfToken} />

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-bold">Nama Sekolah</label>
                                    <Input
                                        name="school_name"
                                        defaultValue={setting.school_name}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold">Tahun Ajaran</label>
                                    <Input
                                        name="academic_year"
                                        defaultValue={setting.academic_year}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-bold">Nama Bank</label>
                                    <Input name="bank_name" defaultValue={setting.bank_name} required />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold">No. Rekening</label>
                                    <Input
                                        name="bank_account_no"
                                        defaultValue={setting.bank_account_no}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold">Atas Nama</label>
                                    <Input
                                        name="bank_account_name"
                                        defaultValue={setting.bank_account_name}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-bold">
                                        Nominal Default SPP (Rp)
                                    </label>
                                    <Input
                                        type="number"
                                        name="default_spp"
                                        defaultValue={setting.default_spp}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold">
                                        Nominal Default LKS (Rp)
                                    </label>
                                    <Input
                                        type="number"
                                        name="default_lks"
                                        defaultValue={setting.default_lks}
                                        required
                                    />
                                </div>
                            </div>

                            <Button type="submit" className="w-fit">
                                <Save className="size-4" />
                                <span>Simpan Pengaturan</span>
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Generate Mass Bills */}
                <Card className="lg:col-span-5">
                    <CardHeader>
                        <CardTitle>Terbitkan Tagihan Massal</CardTitle>
                        <CardDescription>
                            Siswa yatim otomatis dibebaskan dari tagihan SPP (BR-01).
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form
                            method="POST"
                            action="/admin/tagihan/generate"
                            className="flex flex-col gap-4"
                        >
                            <input type="hidden" name="_token" value={csrfToken} />

                            <div>
                                <label className="mb-1 block text-xs font-bold">Kategori Tagihan</label>
                                <select
                                    name="category_id"
                                    required
                                    className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-semibold"
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-bold">
                                        Bulan (1-12, opsional)
                                    </label>
                                    <Input
                                        type="number"
                                        name="month"
                                        min="1"
                                        max="12"
                                        defaultValue={new Date().getMonth() + 1}
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold">Tahun</label>
                                    <Input
                                        type="number"
                                        name="year"
                                        defaultValue={new Date().getFullYear()}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-bold">Nominal (Rp)</label>
                                    <Input
                                        type="number"
                                        name="amount"
                                        defaultValue={setting.default_spp || 55000}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold">Jatuh Tempo</label>
                                    <Input type="date" name="due_date" required />
                                </div>
                            </div>

                            <Button type="submit" variant="secondary">
                                <ReceiptText className="size-4" />
                                <span>Terbitkan Tagihan</span>
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
