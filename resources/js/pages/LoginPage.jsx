import React, { useState } from 'react';
import { Eye, EyeOff, Info, Lock, Phone, User, UserPlus, LogIn } from 'lucide-react';
import { BrandEmblem } from '@/components/BrandEmblem';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';

export function LoginPage({
    activeTab = 'login',
    errors = [],
    success = null,
    oldInput = {},
    csrfToken,
}) {
    const [tab, setTab] = useState(activeTab === 'register' ? 'register' : 'login');
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-gradient-to-b from-[#fafcf8] via-[#f4f9f1] to-[#ebf4e7]">
            {/* Top Green Wave Header */}
            <header className="relative z-10 shrink-0">
                <svg
                    className="pointer-events-none absolute inset-x-0 top-0 h-40 w-full sm:h-44"
                    viewBox="0 0 1440 240"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <defs>
                        <linearGradient id="headerGradMain" x1="0%" y1="0%" x2="100%" y2="25%">
                            <stop offset="0%" stopColor="#0A5C2B" />
                            <stop offset="35%" stopColor="#1E8C3A" />
                            <stop offset="68%" stopColor="#4EB432" />
                            <stop offset="100%" stopColor="#0B5E2E" />
                        </linearGradient>
                        <linearGradient id="headerGradRibbon" x1="0%" y1="100%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#0D6E33" stopOpacity=".55" />
                            <stop offset="50%" stopColor="#7FD13B" stopOpacity=".35" />
                            <stop offset="100%" stopColor="#074B24" stopOpacity=".7" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M0 0h1440v175c-150 45-280-40-480-70-185-28-305 50-530 80C235 212 95 180 0 152Z"
                        fill="url(#headerGradMain)"
                    />
                    <path
                        d="M0 122c240 58 480 23 735-34s490-36 705 44V0H0Z"
                        fill="url(#headerGradRibbon)"
                    />
                </svg>

                <div className="relative z-20 mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 pt-5 sm:px-8 lg:px-12">
                    <div className="flex items-center gap-3 sm:gap-4">
                        <BrandEmblem className="size-12 shrink-0 drop-shadow-md sm:size-16" />
                        <div className="flex flex-col text-white">
                            <span className="text-xl font-extrabold tracking-wide drop-shadow-sm sm:text-3xl">
                                SMARTFALAH
                            </span>
                            <span className="text-[11px] font-medium text-white/90 sm:text-sm">
                                Solusi Cerdas untuk Administrasi Sekolah Anda
                            </span>
                        </div>
                    </div>

                    <Dialog>
                        <DialogTrigger asChild>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                className="rounded-full border border-white/30 bg-white/20 text-white backdrop-blur-md hover:bg-white/30"
                            >
                                <Info className="size-3.5" />
                                <span className="hidden sm:inline">Akun Demo</span>
                                <span className="sm:hidden">Demo</span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-sm">
                            <DialogHeader>
                                <DialogTitle>Akun Demo SmartFalah</DialogTitle>
                                <DialogDescription>
                                    Gunakan kredensial berikut untuk mencoba portal wali murid atau panel admin TU.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="flex flex-col gap-3 text-sm">
                                <div className="rounded-xl border bg-secondary/40 p-3">
                                    <p className="font-extrabold text-primary">Wali Murid</p>
                                    <p className="mt-1 text-muted-foreground">
                                        Username: <strong className="text-foreground">ahmadsahroni</strong>
                                    </p>
                                    <p className="text-muted-foreground">
                                        Password: <strong className="text-foreground">Ahmadsahroni1</strong>
                                    </p>
                                </div>
                                <div className="rounded-xl border bg-secondary/40 p-3">
                                    <p className="font-extrabold text-primary">Admin TU (/admin)</p>
                                    <p className="mt-1 text-muted-foreground">
                                        Username: <strong className="text-foreground">admin_tu</strong>
                                    </p>
                                    <p className="text-muted-foreground">
                                        Password: <strong className="text-foreground">password</strong>
                                    </p>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </header>

            {/* Main Hero + Auth Card */}
            <main className="relative z-10 flex flex-1 items-center px-4 pb-16 pt-10 sm:px-8 lg:px-12 lg:pt-6">
                <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                    {/* Left Hero Copy */}
                    <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
                        <p className="text-lg font-bold text-primary sm:text-2xl">
                            Selamat Datang di
                        </p>
                        <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-primary sm:text-5xl">
                            SMARTFALAH
                        </h1>
                        <div className="my-4 h-1 w-16 rounded-full bg-primary/40" />
                        <p className="max-w-lg text-base font-medium leading-relaxed text-muted-foreground sm:text-lg">
                            Solusi pembayaran SPP dan biaya pendidikan yang lebih mudah, aman, dan
                            transparan untuk wali murid, siswa, dan pihak sekolah.
                        </p>
                        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-4 py-1.5 text-xs font-bold text-primary">
                            <span className="size-2 rounded-full bg-emerald-500" />
                            MI Nurul Falah · Tahun Ajaran 2026/2027
                        </div>

                        <div className="mt-6 hidden max-w-md lg:block">
                            <img
                                src="/assets/hero-madrasah.jpg"
                                alt="Ilustrasi Siswa dan Madrasah MI Nurul Falah"
                                className="max-h-72 w-full object-contain mix-blend-multiply"
                            />
                        </div>
                    </div>

                    {/* Right Auth Card */}
                    <div className="flex justify-center lg:col-span-6 lg:justify-end">
                        <Card className="w-full max-w-md border-white/90 shadow-[0_18px_45px_rgba(11,77,43,0.12)]">
                            <CardHeader className="pb-4">
                                <Tabs value={tab} onValueChange={setTab} className="w-full">
                                    <TabsList className="grid w-full grid-cols-2 gap-1.5 bg-secondary/70 p-1.5">
                                        <TabsTrigger value="register">
                                            <UserPlus className="size-4" />
                                            <span>Buat Akun Baru</span>
                                        </TabsTrigger>
                                        <TabsTrigger value="login">
                                            <LogIn className="size-4" />
                                            <span>Masuk</span>
                                        </TabsTrigger>
                                    </TabsList>

                                    <div className="mt-6">
                                        <CardTitle className="text-2xl text-primary">
                                            {tab === 'register'
                                                ? 'Buat Akun Anda'
                                                : 'Masuk ke Akun Anda'}
                                        </CardTitle>
                                        <CardDescription className="mt-1.5">
                                            {tab === 'register'
                                                ? 'Daftarkan akun wali murid untuk melanjutkan ke sistem pembayaran.'
                                                : 'Masukkan username, email, nomor HP, atau NISN dan kata sandi untuk melanjutkan.'}
                                        </CardDescription>
                                    </div>

                                    {errors.length > 0 && (
                                        <Alert variant="destructive" className="mt-4">
                                            <AlertDescription>{errors[0]}</AlertDescription>
                                        </Alert>
                                    )}

                                    {success && (
                                        <Alert variant="success" className="mt-4">
                                            <AlertDescription>{success}</AlertDescription>
                                        </Alert>
                                    )}

                                    <TabsContent value="login" className="mt-5">
                                        <form method="POST" action="/login" className="flex flex-col gap-4">
                                            <input type="hidden" name="_token" value={csrfToken} />

                                            <div className="relative">
                                                <User className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-primary" />
                                                <Input
                                                    name="login"
                                                    type="text"
                                                    placeholder="Username, email, No. HP, atau NISN"
                                                    defaultValue={oldInput.login || ''}
                                                    autoComplete="username"
                                                    required
                                                    className="pl-10"
                                                />
                                            </div>

                                            <div className="relative">
                                                <Lock className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-primary" />
                                                <Input
                                                    name="password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    placeholder="Masukkan kata sandi"
                                                    autoComplete="current-password"
                                                    required
                                                    className="pl-10 pr-10"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword((prev) => !prev)}
                                                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                                                    aria-label="Tampilkan atau sembunyikan kata sandi"
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="size-4" />
                                                    ) : (
                                                        <Eye className="size-4" />
                                                    )}
                                                </button>
                                            </div>

                                            <Button type="submit" size="lg" className="mt-1 w-full font-extrabold">
                                                MASUK
                                            </Button>
                                        </form>

                                        <div className="mt-5 flex items-center gap-3">
                                            <Separator className="flex-1" />
                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <button
                                                        type="button"
                                                        className="text-xs font-bold text-primary hover:underline"
                                                    >
                                                        Lupa Kata Sandi?
                                                    </button>
                                                </DialogTrigger>
                                                <DialogContent className="max-w-sm">
                                                    <DialogHeader>
                                                        <DialogTitle>Bantuan Reset Kata Sandi</DialogTitle>
                                                        <DialogDescription>
                                                            Silakan hubungi petugas Tata Usaha (TU) MI Nurul Falah untuk
                                                            melakukan reset kata sandi akun wali murid Anda.
                                                        </DialogDescription>
                                                    </DialogHeader>
                                                </DialogContent>
                                            </Dialog>
                                            <Separator className="flex-1" />
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="register" className="mt-5">
                                        <form method="POST" action="/register" className="flex flex-col gap-4">
                                            <input type="hidden" name="_token" value={csrfToken} />

                                            <div className="relative">
                                                <User className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-primary" />
                                                <Input
                                                    name="username"
                                                    type="text"
                                                    placeholder="Masukkan Username"
                                                    defaultValue={oldInput.username || ''}
                                                    autoComplete="username"
                                                    required
                                                    className="pl-10"
                                                />
                                            </div>

                                            <div className="relative">
                                                <Phone className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-primary" />
                                                <Input
                                                    name="phone"
                                                    type="tel"
                                                    placeholder="Masukkan No Handphone"
                                                    defaultValue={oldInput.phone || ''}
                                                    autoComplete="tel"
                                                    required
                                                    className="pl-10"
                                                />
                                            </div>

                                            <div className="relative">
                                                <Lock className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-primary" />
                                                <Input
                                                    name="password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    placeholder="Masukkan kata sandi"
                                                    autoComplete="new-password"
                                                    required
                                                    className="pl-10 pr-10"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword((prev) => !prev)}
                                                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                                                    aria-label="Tampilkan atau sembunyikan kata sandi"
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="size-4" />
                                                    ) : (
                                                        <Eye className="size-4" />
                                                    )}
                                                </button>
                                            </div>

                                            <Button type="submit" size="lg" className="mt-1 w-full font-extrabold">
                                                BUAT AKUN
                                            </Button>
                                        </form>
                                    </TabsContent>
                                </Tabs>
                            </CardHeader>
                            <CardContent className="hidden" />
                        </Card>
                    </div>
                </div>
            </main>

            {/* Bottom Decorative Waves */}
            <div className="pointer-events-none fixed inset-x-0 bottom-0 z-0 h-28 sm:h-36" aria-hidden="true">
                <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="size-full">
                    <path
                        d="M0 120c240-60 440 25 730-5 280-30 500-80 710-20v105H0Z"
                        fill="#DDECD9"
                    />
                    <path
                        d="M0 150c310 45 620-65 950-20 240 32 380 2 490-12v82H0Z"
                        fill="#C9E2C4"
                    />
                    <path
                        d="M0 175c290-35 540 10 880-15 270-20 430 8 560-5v45H0Z"
                        fill="#B6D9B0"
                    />
                </svg>
            </div>
        </div>
    );
}
