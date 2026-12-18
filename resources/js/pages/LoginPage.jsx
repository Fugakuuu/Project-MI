import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SPRING_SMOOTH, SPRING_SNAPPY, StaggerContainer, StaggerItem } from '@/components/ui/motion';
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

    // State & real-time validation untuk Tab Masuk
    const [loginForm, setLoginForm] = useState({
        login: oldInput.login || '',
        password: '',
    });
    const [loginTouched, setLoginTouched] = useState({});

    // State & real-time validation untuk Tab Buat Akun Baru
    const [registerForm, setRegisterForm] = useState({
        username: oldInput.username || '',
        phone: oldInput.phone || '',
        password: '',
    });
    const [registerTouched, setRegisterTouched] = useState({});

    const validateLogin = (values) => {
        const errs = {};
        if (!values.login.trim()) {
            errs.login = 'Username, email, No. HP, atau NIS wajib diisi.';
        } else if (values.login.trim().length < 3) {
            errs.login = 'Minimal 3 karakter.';
        }
        if (!values.password) {
            errs.password = 'Kata sandi wajib diisi.';
        }
        return errs;
    };

    const validateRegister = (values) => {
        const errs = {};
        const username = values.username.trim();
        const phone = values.phone.trim();

        if (!username) {
            errs.username = 'Username wajib diisi.';
        } else if (username.length < 3) {
            errs.username = 'Username minimal 3 karakter.';
        } else if (/\s/.test(username)) {
            errs.username = 'Username tidak boleh mengandung spasi.';
        }

        if (!phone) {
            errs.phone = 'No. Handphone wajib diisi.';
        } else if (!/^[0-9+]{9,15}$/.test(phone)) {
            errs.phone = 'Masukkan nomor HP yang valid (9–15 digit angka).';
        }

        if (!values.password) {
            errs.password = 'Kata sandi wajib diisi.';
        } else if (values.password.length < 6) {
            errs.password = 'Kata sandi minimal 6 karakter.';
        }
        return errs;
    };

    const loginErrors = validateLogin(loginForm);
    const registerErrors = validateRegister(registerForm);

    const handleLoginSubmit = (e) => {
        setLoginTouched({ login: true, password: true });
        if (Object.keys(loginErrors).length > 0) {
            e.preventDefault();
        }
    };

    const handleRegisterSubmit = (e) => {
        setRegisterTouched({ username: true, phone: true, password: true });
        if (Object.keys(registerErrors).length > 0) {
            e.preventDefault();
        }
    };

    return (
        <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-slate-50">
            {/* Background Image Layer */}
            <div
                className="pointer-events-none fixed inset-0 bg-[url('/images/bg-baru.svg')] bg-cover bg-center bg-no-repeat"
                aria-hidden="true"
            />

            {/* Top Transparent Brand Header */}
            <header className="relative z-10 shrink-0">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 pt-5 sm:px-8 lg:px-12">
                    <div className="flex items-center gap-3 sm:gap-4">
                        <img
                            src="/images/logo-sekolah.webp"
                            alt="Logo MI Nurul Falah"
                            className="size-12 shrink-0 object-contain drop-shadow-md sm:size-16"
                        />
                        <div className="flex flex-col text-white">
                            <span className="text-xl font-extrabold tracking-wide drop-shadow-sm sm:text-3xl">
                                SMARTFALAH
                            </span>
                            <span className="text-[11px] font-medium text-white/95 drop-shadow-sm sm:text-sm">
                                Solusi Cerdas untuk Administrasi Sekolah Anda
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Hero + Auth Card */}
            <main className="relative z-10 flex flex-1 items-center px-4 pb-12 pt-8 sm:px-8 lg:px-12">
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

                        <div className="mt-4 max-w-xs sm:max-w-sm lg:mt-6 lg:max-w-md">
                            <img
                                src="/images/model-anak.webp"
                                alt="Ilustrasi Siswa dan Madrasah MI Nurul Falah"
                                className="max-h-56 w-full object-contain sm:max-h-64 lg:max-h-72"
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
                                                : 'Masukkan username, email, nomor HP, atau NIS dan kata sandi untuk melanjutkan.'}
                                        </CardDescription>
                                    </div>

                                    <AnimatePresence mode="wait">
                                        {errors.length > 0 && (
                                            <motion.div
                                                key="login-error"
                                                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                                                transition={SPRING_SNAPPY}
                                            >
                                                <Alert variant="destructive" className="mt-4">
                                                    <AlertDescription>{errors[0]}</AlertDescription>
                                                </Alert>
                                            </motion.div>
                                        )}

                                        {success && (
                                            <motion.div
                                                key="login-success"
                                                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                                                transition={SPRING_SNAPPY}
                                            >
                                                <Alert variant="success" className="mt-4">
                                                    <AlertDescription>{success}</AlertDescription>
                                                </Alert>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <TabsContent value="login" className="mt-5">
                                        <form method="POST" action="/login" onSubmit={handleLoginSubmit} noValidate className="flex flex-col gap-4">
                                            <input type="hidden" name="_token" value={csrfToken} />

                                            <div>
                                                <div className="relative">
                                                    <User className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-primary" />
                                                    <Input
                                                        name="login"
                                                        type="text"
                                                        placeholder="Username, email, No. HP, atau NIS"
                                                        value={loginForm.login}
                                                        onChange={(e) => {
                                                            setLoginForm((prev) => ({ ...prev, login: e.target.value }));
                                                            setLoginTouched((prev) => ({ ...prev, login: true }));
                                                        }}
                                                        onBlur={() => setLoginTouched((prev) => ({ ...prev, login: true }))}
                                                        autoComplete="username"
                                                        required
                                                        className={`pl-10 ${loginTouched.login && loginErrors.login ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                                    />
                                                </div>
                                                {loginTouched.login && loginErrors.login && (
                                                    <p className="mt-1 text-xs font-medium text-destructive">{loginErrors.login}</p>
                                                )}
                                            </div>

                                            <div>
                                                <div className="relative">
                                                    <Lock className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-primary" />
                                                    <Input
                                                        name="password"
                                                        type={showPassword ? 'text' : 'password'}
                                                        placeholder="Masukkan kata sandi"
                                                        value={loginForm.password}
                                                        onChange={(e) => {
                                                            setLoginForm((prev) => ({ ...prev, password: e.target.value }));
                                                            setLoginTouched((prev) => ({ ...prev, password: true }));
                                                        }}
                                                        onBlur={() => setLoginTouched((prev) => ({ ...prev, password: true }))}
                                                        autoComplete="current-password"
                                                        required
                                                        className={`pl-10 pr-10 ${loginTouched.password && loginErrors.password ? 'border-destructive focus-visible:ring-destructive' : ''}`}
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
                                                {loginTouched.password && loginErrors.password && (
                                                    <p className="mt-1 text-xs font-medium text-destructive">{loginErrors.password}</p>
                                                )}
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
                                        <form method="POST" action="/register" onSubmit={handleRegisterSubmit} noValidate className="flex flex-col gap-4">
                                            <input type="hidden" name="_token" value={csrfToken} />

                                            <div>
                                                <div className="relative">
                                                    <User className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-primary" />
                                                    <Input
                                                        name="username"
                                                        type="text"
                                                        placeholder="Masukkan Username"
                                                        value={registerForm.username}
                                                        onChange={(e) => {
                                                            setRegisterForm((prev) => ({ ...prev, username: e.target.value }));
                                                            setRegisterTouched((prev) => ({ ...prev, username: true }));
                                                        }}
                                                        onBlur={() => setRegisterTouched((prev) => ({ ...prev, username: true }))}
                                                        autoComplete="username"
                                                        required
                                                        className={`pl-10 ${registerTouched.username && registerErrors.username ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                                    />
                                                </div>
                                                {registerTouched.username && registerErrors.username && (
                                                    <p className="mt-1 text-xs font-medium text-destructive">{registerErrors.username}</p>
                                                )}
                                            </div>

                                            <div>
                                                <div className="relative">
                                                    <Phone className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-primary" />
                                                    <Input
                                                        name="phone"
                                                        type="tel"
                                                        placeholder="Masukkan No Handphone"
                                                        value={registerForm.phone}
                                                        onChange={(e) => {
                                                            setRegisterForm((prev) => ({ ...prev, phone: e.target.value }));
                                                            setRegisterTouched((prev) => ({ ...prev, phone: true }));
                                                        }}
                                                        onBlur={() => setRegisterTouched((prev) => ({ ...prev, phone: true }))}
                                                        autoComplete="tel"
                                                        required
                                                        className={`pl-10 ${registerTouched.phone && registerErrors.phone ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                                    />
                                                </div>
                                                {registerTouched.phone && registerErrors.phone && (
                                                    <p className="mt-1 text-xs font-medium text-destructive">{registerErrors.phone}</p>
                                                )}
                                            </div>

                                            <div>
                                                <div className="relative">
                                                    <Lock className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-primary" />
                                                    <Input
                                                        name="password"
                                                        type={showPassword ? 'text' : 'password'}
                                                        placeholder="Masukkan kata sandi"
                                                        value={registerForm.password}
                                                        onChange={(e) => {
                                                            setRegisterForm((prev) => ({ ...prev, password: e.target.value }));
                                                            setRegisterTouched((prev) => ({ ...prev, password: true }));
                                                        }}
                                                        onBlur={() => setRegisterTouched((prev) => ({ ...prev, password: true }))}
                                                        autoComplete="new-password"
                                                        required
                                                        className={`pl-10 pr-10 ${registerTouched.password && registerErrors.password ? 'border-destructive focus-visible:ring-destructive' : ''}`}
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
                                                {registerTouched.password && registerErrors.password && (
                                                    <p className="mt-1 text-xs font-medium text-destructive">{registerErrors.password}</p>
                                                )}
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
