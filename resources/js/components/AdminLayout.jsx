import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SPRING_SNAPPY } from '@/components/ui/motion';
import {
    Home,
    Users,
    GraduationCap,
    CreditCard,
    History,
    BarChart3,
    FileSpreadsheet,
    ClipboardList,
    FileText,
    Settings,
    ChevronDown,
    ChevronRight,
    Menu,
    LogOut,
    User,
} from 'lucide-react';
import { BrandEmblem } from '@/components/BrandEmblem';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

function AdminSidebarContent({ currentPage, user, csrfToken, onNavigate }) {
    const [profileOpen, setProfileOpen] = useState(false);

    const navItems = [
        { key: 'admin.beranda', label: 'Beranda', href: '/admin', icon: Home },
        { key: 'admin.siswa', label: 'Data Siswa', href: '/admin/siswa', icon: Users },
        { key: 'admin.orang-tua', label: 'Data Orang Tua', href: '/admin/orang-tua', icon: Users },
        { key: 'admin.pengaturan', label: 'Penetapan Tagihan', href: '/admin/pengaturan', icon: FileText },
        { key: 'admin.pembayaran', label: 'Pembayaran', href: '/admin/pembayaran', icon: CreditCard },
        { key: 'admin.riwayat', label: 'Riwayat Transaksi', href: '/admin/riwayat', icon: History },
        { key: 'admin.laporan-rekap', label: 'Laporan', href: '/admin/laporan/rekap', icon: BarChart3 },
    ];

    return (
        <div className="relative flex h-full flex-col justify-between overflow-hidden bg-white">
            {/* Soft bottom-left decorative wave */}
            <svg
                viewBox="0 0 260 120"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full opacity-75"
            >
                <path d="M0 60c70-35 140 20 260-15v75H0Z" fill="#E3F2DF" />
                <path d="M0 85c90-20 170 15 260-5v40H0Z" fill="#CBE7C5" />
            </svg>

            <div className="relative z-10 flex flex-col gap-6 p-5">
                <a href="/admin" onClick={onNavigate} className="flex items-center gap-3">
                    <BrandEmblem className="size-12 shrink-0 drop-shadow-sm" />
                    <div className="flex flex-col">
                        <span className="text-xl font-extrabold leading-none tracking-tight text-primary">
                            smartfalah
                        </span>
                        <span className="mt-1 text-[11px] font-semibold leading-tight text-muted-foreground">
                            Solusi Cerdas untuk Administrasi Sekolah Anda
                        </span>
                    </div>
                </a>

                <nav className="flex flex-col gap-1" aria-label="Navigasi Admin">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = currentPage === item.key;
                        return (
                            <a
                                key={item.key}
                                href={item.href}
                                onClick={onNavigate}
                                className={cn(
                                    'relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors',
                                    active
                                        ? 'text-primary'
                                        : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                                )}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="admin-nav-active-pill"
                                        transition={SPRING_SNAPPY}
                                        className="absolute inset-0 rounded-xl bg-[#E8F5E9]"
                                    />
                                )}
                                <Icon className={cn('relative z-10 size-4 shrink-0', active && 'text-primary')} />
                                <span className="relative z-10">{item.label}</span>
                            </a>
                        );
                    })}

                </nav>
            </div>

            <div className="relative z-10 border-t border-black/5 p-4">
                <AnimatePresence>
                    {profileOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 6, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.96 }}
                            transition={SPRING_SNAPPY}
                            className="mb-2 flex flex-col gap-1 rounded-xl border bg-white p-1.5 shadow-md"
                        >
                            <a
                                href="/admin/pengaturan?tab=profile"
                                onClick={onNavigate}
                                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-foreground hover:bg-muted/60"
                            >
                                <User className="size-3.5 text-primary" />
                                <span>Profile</span>
                            </a>
                            <a
                                href="/admin/pengaturan?tab=setting"
                                onClick={onNavigate}
                                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-foreground hover:bg-muted/60"
                            >
                                <Settings className="size-3.5 text-primary" />
                                <span>Setting</span>
                            </a>
                        </motion.div>
                    )}
                </AnimatePresence>
                <div className="flex items-center justify-between gap-2">
                    <button
                        type="button"
                        onClick={() => setProfileOpen((prev) => !prev)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl p-1 text-left transition-colors hover:bg-muted/50"
                    >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/80 text-primary shadow-sm">
                            <User className="size-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-extrabold text-foreground">
                                Administrator
                            </p>
                            <p className="truncate text-[11px] font-medium text-muted-foreground">
                                {user?.email || 'tu@minurulfalah.sch.id'}
                            </p>
                        </div>
                        <ChevronDown className={cn('size-3.5 shrink-0 text-muted-foreground transition-transform', profileOpen && 'rotate-180')} />
                    </button>

                    <form method="POST" action="/logout">
                        <input type="hidden" name="_token" value={csrfToken} />
                        <Button
                            type="submit"
                            variant="ghost"
                            size="icon"
                            title="Keluar"
                            className="text-muted-foreground hover:bg-red-50 hover:text-red-600"
                        >
                            <LogOut className="size-4" />
                            <span className="sr-only">Keluar</span>
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export function AdminLayout({ currentPage, user, csrfToken, success, errors = [], children }) {
    const [showSuccess, setShowSuccess] = useState(Boolean(success));
    const [showError, setShowError] = useState(Boolean(errors?.length > 0));

    useEffect(() => {
        setShowSuccess(Boolean(success));
        if (success) {
            const timer = setTimeout(() => setShowSuccess(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [success]);

    useEffect(() => {
        setShowError(Boolean(errors?.length > 0));
        if (errors?.length > 0) {
            const timer = setTimeout(() => setShowError(false), 6000);
            return () => clearTimeout(timer);
        }
    }, [errors]);

    useEffect(() => {
        const handleSubmit = (e) => {
            if (e.defaultPrevented) return;
            const form = e.target;
            if (!(form instanceof HTMLFormElement)) return;
            const buttons = form.querySelectorAll('button[type="submit"], button:not([type])');
            buttons.forEach((btn) => {
                btn.disabled = true;
                btn.classList.add('opacity-70', 'cursor-not-allowed');
                btn.innerHTML =
                    '<span class="inline-flex items-center gap-2"><svg class="size-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path></svg>Memproses...</span>';
            });
        };
        document.addEventListener('submit', handleSubmit);
        return () => document.removeEventListener('submit', handleSubmit);
    }, []);
    return (
        <div className="relative min-h-screen bg-[#F7FAF6]">
            {/* Desktop Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-emerald-950/10 bg-white lg:block">
                <AdminSidebarContent
                    currentPage={currentPage}
                    user={user}
                    csrfToken={csrfToken}
                />
            </aside>

            {/* Mobile Top Header */}
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white/95 px-4 backdrop-blur lg:hidden">
                <a href="/admin" className="flex items-center gap-2.5">
                    <BrandEmblem className="size-9" />
                    <div className="flex flex-col">
                        <span className="text-base font-extrabold leading-tight text-primary">
                            smartfalah
                        </span>
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            Admin Panel
                        </span>
                    </div>
                </a>

                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" size="icon" aria-label="Buka menu">
                            <Menu className="size-5" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-72 p-0">
                        <SheetHeader className="sr-only">
                            <SheetTitle>Menu Admin</SheetTitle>
                        </SheetHeader>
                        <AdminSidebarContent
                            currentPage={currentPage}
                            user={user}
                            csrfToken={csrfToken}
                        />
                    </SheetContent>
                </Sheet>
            </header>

            {/* Main Content */}
            <div className="relative flex min-h-screen flex-col lg:pl-64">
                {/* Top Green Wave Banner */}
                <div className="relative hidden h-20 w-full overflow-hidden lg:block" aria-hidden="true">
                    <svg viewBox="0 0 1200 110" preserveAspectRatio="none" className="size-full">
                        <defs>
                            <linearGradient id="adminTopGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#046C3B" />
                                <stop offset="50%" stopColor="#129E44" />
                                <stop offset="100%" stopColor="#035A30" />
                            </linearGradient>
                        </defs>
                        <path
                            d="M0 0h1200v78c-220 26-440-18-690-18-240 0-380 34-510 22V0Z"
                            fill="url(#adminTopGrad)"
                        />
                        <path
                            d="M0 58c300 28 600-35 1200 12"
                            fill="none"
                            stroke="#86EFAC"
                            strokeOpacity="0.35"
                            strokeWidth="2.5"
                        />
                    </svg>
                </div>

                <main className="relative z-10 flex-1 px-4 pb-20 pt-6 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-6xl">
                        {showSuccess && success && (
                            <Alert variant="success" className="mb-5 flex items-center justify-between gap-3">
                                <AlertDescription>{success}</AlertDescription>
                                <button
                                    type="button"
                                    onClick={() => setShowSuccess(false)}
                                    className="rounded-md p-1 text-current/70 hover:bg-black/5 hover:text-current"
                                    aria-label="Tutup notifikasi"
                                >
                                    <X className="size-4" />
                                </button>
                            </Alert>
                        )}
                        {showError && errors?.length > 0 && (
                            <Alert variant="destructive" className="mb-5 flex items-center justify-between gap-3">
                                <AlertDescription>{errors[0]}</AlertDescription>
                                <button
                                    type="button"
                                    onClick={() => setShowError(false)}
                                    className="rounded-md p-1 text-current/70 hover:bg-black/5 hover:text-current"
                                    aria-label="Tutup notifikasi"
                                >
                                    <X className="size-4" />
                                </button>
                            </Alert>
                        )}

                        {children}
                    </div>
                </main>

                {/* Bottom Decorative Wave */}
                <div
                    className="pointer-events-none fixed bottom-0 right-0 z-0 h-28 w-full opacity-80 lg:left-64 lg:w-[calc(100%-16rem)]"
                    aria-hidden="true"
                >
                    <svg viewBox="0 0 1200 140" preserveAspectRatio="none" className="size-full">
                        <path
                            d="M0 105c220-55 460 10 740-25 220-28 340-55 460-20v80H0Z"
                            fill="#DFF0DA"
                        />
                        <path
                            d="M0 120c290 15 560-45 890-15 160 15 240 5 310-10v45H0Z"
                            fill="#CBE5C5"
                        />
                    </svg>
                </div>
            </div>
        </div>
    );
}
