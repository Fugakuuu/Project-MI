import React from 'react';
import {
    Home,
    CreditCard,
    History,
    Menu,
    LogOut,
    GraduationCap,
    User,
} from 'lucide-react';
import { BrandEmblem } from '@/components/BrandEmblem';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
    { key: 'dashboard', label: 'Beranda', href: '/dashboard', icon: Home },
    { key: 'pembayaran', label: 'Pembayaran', href: '/pembayaran', icon: CreditCard },
    { key: 'riwayat', label: 'Riwayat', href: '/riwayat', icon: History },
];

function SidebarNav({ currentPage, activeStudent, user, csrfToken, onNavigate }) {
    const querySuffix = activeStudent ? `?siswa=${activeStudent.id}` : '';

    return (
        <div className="flex h-full flex-col justify-between">
            <div className="flex flex-col gap-6">
                <a
                    href={`/dashboard${querySuffix}`}
                    onClick={onNavigate}
                    className="flex items-center gap-3 px-2"
                >
                    <BrandEmblem className="size-11 shrink-0 drop-shadow-sm" />
                    <div className="flex flex-col">
                        <span className="text-lg font-extrabold tracking-tight text-primary">
                            SMARTFALAH
                        </span>
                        <span className="text-[11px] font-semibold text-muted-foreground">
                            MI Nurul Falah
                        </span>
                    </div>
                </a>

                <Separator />

                <nav className="flex flex-col gap-1.5" aria-label="Menu utama">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const active = currentPage === item.key;
                        return (
                            <a
                                key={item.key}
                                href={`${item.href}${querySuffix}`}
                                onClick={onNavigate}
                                className={cn(
                                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors',
                                    active
                                        ? 'bg-primary text-primary-foreground shadow-sm'
                                        : 'text-muted-foreground hover:bg-secondary hover:text-secondary-foreground'
                                )}
                            >
                                <Icon className="size-4 shrink-0" />
                                <span>{item.label}</span>
                            </a>
                        );
                    })}
                </nav>
            </div>

            <div className="flex flex-col gap-3">
                {activeStudent && (
                    <div className="rounded-xl border bg-secondary/50 p-3">
                        <div className="flex items-center gap-2 text-xs font-extrabold text-primary">
                            <GraduationCap className="size-4 shrink-0" />
                            <span className="truncate">{activeStudent.name}</span>
                        </div>
                        <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                            Kelas {activeStudent.class_name || '-'} · NISN {activeStudent.nisn}
                        </p>
                    </div>
                )}

                <Separator />

                <div className="flex items-center justify-between gap-2 px-1">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <User className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-xs font-extrabold text-foreground">
                                {user?.name || 'Wali Murid'}
                            </p>
                            <p className="truncate text-[11px] font-medium text-muted-foreground">
                                {user?.phone || user?.username || 'Orang Tua'}
                            </p>
                        </div>
                    </div>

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

export function ParentLayout({ currentPage, user, activeStudent, csrfToken, children }) {
    const querySuffix = activeStudent ? `?siswa=${activeStudent.id}` : '';

    return (
        <div className="min-h-screen bg-background">
            {/* Desktop Sidebar */}
            <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-card p-5 lg:block">
                <SidebarNav
                    currentPage={currentPage}
                    activeStudent={activeStudent}
                    user={user}
                    csrfToken={csrfToken}
                />
            </aside>

            {/* Mobile Top Header */}
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card/95 px-4 backdrop-blur lg:hidden">
                <a href={`/dashboard${querySuffix}`} className="flex items-center gap-2.5">
                    <BrandEmblem className="size-9" />
                    <div className="flex flex-col">
                        <span className="text-base font-extrabold leading-tight text-primary">
                            SMARTFALAH
                        </span>
                        <span className="text-[10px] font-semibold text-muted-foreground">
                            MI Nurul Falah
                        </span>
                    </div>
                </a>

                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" size="icon" aria-label="Buka menu">
                            <Menu className="size-5" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-72 p-5">
                        <SheetHeader className="sr-only">
                            <SheetTitle>Menu Navigasi</SheetTitle>
                        </SheetHeader>
                        <SidebarNav
                            currentPage={currentPage}
                            activeStudent={activeStudent}
                            user={user}
                            csrfToken={csrfToken}
                        />
                    </SheetContent>
                </Sheet>
            </header>

            {/* Main Content */}
            <main className="pb-24 lg:pb-10 lg:pl-64">
                <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    {children}
                </div>
            </main>

            {/* Mobile Bottom Navigation */}
            <nav
                aria-label="Navigasi cepat"
                className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t bg-card/95 backdrop-blur lg:hidden"
            >
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = currentPage === item.key;
                    return (
                        <a
                            key={item.key}
                            href={`${item.href}${querySuffix}`}
                            className={cn(
                                'flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-bold transition-colors',
                                active ? 'text-primary' : 'text-muted-foreground'
                            )}
                        >
                            <Icon className={cn('size-5', active && 'stroke-[2.5]')} />
                            <span>{item.label}</span>
                        </a>
                    );
                })}
            </nav>
        </div>
    );
}
