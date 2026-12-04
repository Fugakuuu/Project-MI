import React from 'react';
import { createRoot } from 'react-dom/client';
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
        createRoot(rootEl).render(<PageComponent {...props} csrfToken={csrfToken} />);
    }
}
