import React from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { PembayaranPage } from '@/pages/PembayaranPage';
import { RiwayatPage } from '@/pages/RiwayatPage';
import { AdminBerandaPage } from '@/pages/admin/AdminBerandaPage';
import { AdminSiswaPage } from '@/pages/admin/AdminSiswaPage';
import { AdminKelasPage } from '@/pages/admin/AdminKelasPage';
import { AdminPembayaranPage } from '@/pages/admin/AdminPembayaranPage';
import { AdminRiwayatPage } from '@/pages/admin/AdminRiwayatPage';
import { AdminLaporanKeuanganPage } from '@/pages/admin/AdminLaporanKeuanganPage';
import { AdminLaporanRekapPage } from '@/pages/admin/AdminLaporanRekapPage';
import { AdminPengaturanPage } from '@/pages/admin/AdminPengaturanPage';
import { AdminOrangTuaPage } from '@/pages/admin/AdminOrangTuaPage';

const PAGES = {
    login: LoginPage,
    dashboard: DashboardPage,
    pembayaran: PembayaranPage,
    riwayat: RiwayatPage,
    'admin.beranda': AdminBerandaPage,
    'admin.siswa': AdminSiswaPage,
    'admin.kelas': AdminKelasPage,
    'admin.pembayaran': AdminPembayaranPage,
    'admin.riwayat': AdminRiwayatPage,
    'admin.laporan-keuangan': AdminLaporanKeuanganPage,
    'admin.laporan-rekap': AdminLaporanRekapPage,
    'admin.pengaturan': AdminPengaturanPage,
    'admin.orang-tua': AdminOrangTuaPage,
};

const rootEl = document.getElementById('app');

if (rootEl) {
    const pageName = rootEl.dataset.page;
    const rawProps = rootEl.dataset.props;
    const props = rawProps ? JSON.parse(rawProps) : {};
    const csrfToken =
        document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    const PageComponent = PAGES[pageName];
    if (PageComponent) {
        if (props.success) {
            setTimeout(() => toast.success(props.success), 100);
        }
        if (Array.isArray(props.errors) && props.errors.length > 0) {
            setTimeout(() => toast.error(props.errors[0]), 100);
        }
        createRoot(rootEl).render(
            <MotionConfig reducedMotion="user">
                <TooltipProvider delayDuration={200}>
                    <PageComponent {...props} csrfToken={csrfToken} />
                    <Toaster richColors position="top-right" />
                </TooltipProvider>
            </MotionConfig>
        );
    }
}
