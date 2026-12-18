<?php

use App\Http\Controllers\AdminPanelController;
use App\Http\Controllers\AutentikasiController;
use App\Http\Controllers\WaliBerandaController;
use App\Http\Controllers\WaliRiwayatController;
use App\Http\Controllers\WaliTagihanController;
use Illuminate\Support\Facades\Route;

// Rute Tamu
Route::middleware('guest')->group(function () {
    Route::get('/login', [AutentikasiController::class, 'tampilkanForm'])->name('login');
    Route::post('/login', [AutentikasiController::class, 'masuk'])->name('login.submit');
    Route::post('/register', [AutentikasiController::class, 'daftar'])->name('register.submit');
});

// Halaman utama SmartFalah
Route::get('/', function () {
    return auth()->check()
        ? (auth()->user()->adalahAdmin() ? redirect()->route('admin.beranda') : redirect()->route('dashboard'))
        : redirect()->route('login');
});

// Panel Admin (React + shadcn/ui)
Route::prefix('admin')->middleware(['auth', 'role:admin'])->name('admin.')->group(function () {
    Route::get('/', [AdminPanelController::class, 'beranda'])->name('beranda');
    Route::get('/siswa', [AdminPanelController::class, 'siswa'])->name('siswa');
    Route::post('/siswa', [AdminPanelController::class, 'simpanSiswa'])->name('siswa.store');
    Route::post('/siswa/reset', [AdminPanelController::class, 'resetSiswa'])->name('siswa.reset');
    Route::post('/siswa/import', [AdminPanelController::class, 'importSiswa'])->name('siswa.import');
    Route::post('/siswa/{siswa}', [AdminPanelController::class, 'perbaruiSiswa'])->name('siswa.update');
    Route::delete('/siswa/{siswa}', [AdminPanelController::class, 'hapusSiswa'])->name('siswa.destroy');
    Route::get('/kelas', [AdminPanelController::class, 'kelas'])->name('kelas');
    Route::post('/kelas', [AdminPanelController::class, 'simpanKelas'])->name('kelas.store');
    Route::get('/pembayaran', [AdminPanelController::class, 'pembayaran'])->name('pembayaran');
    Route::get('/pembayaran/{pembayaran}/bukti', [AdminPanelController::class, 'buktiPembayaran'])->name('pembayaran.bukti');
    Route::post('/pembayaran/cash', [AdminPanelController::class, 'simpanPembayaranTunai'])->name('pembayaran.cash');
    Route::post('/pembayaran/{pembayaran}/verify', [AdminPanelController::class, 'verifikasiPembayaran'])->name('pembayaran.verify');
    Route::get('/riwayat', [AdminPanelController::class, 'riwayat'])->name('riwayat');
    Route::get('/laporan/keuangan', [AdminPanelController::class, 'laporanKeuangan'])->name('laporan.keuangan');
    Route::get('/laporan/rekap', [AdminPanelController::class, 'laporanRekap'])->name('laporan.rekap');
    Route::get('/pengaturan', [AdminPanelController::class, 'pengaturan'])->name('pengaturan');
    Route::post('/pengaturan', [AdminPanelController::class, 'perbaruiPengaturan'])->name('pengaturan.update');
    Route::post('/akun', [AdminPanelController::class, 'perbaruiAkun'])->name('akun.update');
    Route::post('/pengguna-admin', [AdminPanelController::class, 'simpanAdmin'])->name('pengguna-admin.store');
    Route::delete('/pengguna-admin/{pengguna}', [AdminPanelController::class, 'hapusAdmin'])->name('pengguna-admin.destroy');
    Route::get('/orang-tua', [AdminPanelController::class, 'orangTua'])->name('orang-tua');
    Route::post('/orang-tua/{pengguna}/reset-password', [AdminPanelController::class, 'resetPasswordOrangTua'])->name('orang-tua.reset-password');
    Route::delete('/orang-tua/{pengguna}', [AdminPanelController::class, 'hapusOrangTua'])->name('orang-tua.destroy');
    Route::post('/tagihan/generate', [AdminPanelController::class, 'terbitkanTagihan'])->name('tagihan.generate');
    Route::get('/export', [AdminPanelController::class, 'eksporCsv'])->name('export');
});

// Rute Wali Murid
Route::middleware(['auth', 'role:parent'])->group(function () {
    Route::get('/dashboard', [WaliBerandaController::class, 'index'])->name('dashboard');
    Route::post('/anak/tambah', [WaliBerandaController::class, 'tambahAnak'])->name('parent.anak.tambah');
    Route::get('/pembayaran', [WaliTagihanController::class, 'index'])->name('pembayaran');
    Route::post('/pembayaran/{tagihan}/upload', [WaliTagihanController::class, 'unggahBukti'])->name('pembayaran.upload');
    Route::get('/riwayat', [WaliRiwayatController::class, 'index'])->name('riwayat');
});

// Keluar & Ganti Password
Route::post('/logout', [AutentikasiController::class, 'keluar'])->name('logout')->middleware('auth');
Route::post('/password/update', [AutentikasiController::class, 'perbaruiPassword'])->name('password.update')->middleware('auth');
