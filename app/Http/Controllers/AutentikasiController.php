<?php

namespace App\Http\Controllers;

use App\Models\Pengguna;
use App\Models\Siswa;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\View\View;

class AutentikasiController extends Controller
{
    public function tampilkanForm(Request $request): View|RedirectResponse
    {
        if (Auth::check()) {
            return Auth::user()->adalahAdmin()
                ? redirect('/admin')
                : redirect()->route('dashboard');
        }

        $activeTab = $request->query('tab') === 'register' ? 'register' : 'login';

        return view('auth.login', compact('activeTab'));
    }

    public function masuk(Request $request): RedirectResponse
    {
        $kredensial = $request->validate([
            'login' => ['required', 'string'],
            'password' => ['required', 'string'],
        ], [
            'login.required' => 'Username, No. HP, atau NISN wajib diisi.',
            'password.required' => 'Kata sandi wajib diisi.',
        ]);

        $inputMasuk = trim($kredensial['login']);

        $pengguna = Pengguna::query()
            ->whereRaw('LOWER(nama_pengguna) = ?', [mb_strtolower($inputMasuk)])
            ->orWhere('telepon', $inputMasuk)
            ->orWhereRaw('LOWER(email) = ?', [mb_strtolower($inputMasuk)])
            ->first();

        if (!$pengguna) {
            $siswa = Siswa::where('nisn', $inputMasuk)->with('penggunaWali')->first();
            $pengguna = $siswa?->penggunaWali;
        }

        if (!$pengguna || !Hash::check($kredensial['password'], $pengguna->kata_sandi)) {
            return back()
                ->withInput($request->only('login'))
                ->withErrors(['login' => 'Username atau kata sandi tidak sesuai.']);
        }

        Auth::login($pengguna, true);
        $request->session()->regenerate();

        return $pengguna->adalahAdmin()
            ? redirect()->intended('/admin')
            : redirect()->intended(route('dashboard'));
    }

    public function daftar(Request $request): RedirectResponse
    {
        $tervalidasi = $request->validate([
            'username' => ['required', 'string', 'min:3', 'max:50', 'unique:pengguna,nama_pengguna'],
            'phone' => ['required', 'string', 'min:9', 'max:20'],
            'password' => ['required', 'string', 'min:6'],
        ], [
            'username.required' => 'Username wajib diisi.',
            'username.unique' => 'Username sudah terdaftar.',
            'phone.required' => 'No Handphone wajib diisi.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.min' => 'Kata sandi minimal 6 karakter.',
        ]);

        $pengguna = Pengguna::create([
            'nama' => $tervalidasi['username'],
            'nama_pengguna' => $tervalidasi['username'],
            'telepon' => $tervalidasi['phone'],
            'peran' => 'parent',
            'kata_sandi' => Hash::make($tervalidasi['password']),
        ]);

        Auth::login($pengguna);
        $request->session()->regenerate();

        return redirect()->route('dashboard')
            ->with('success', 'Akun berhasil dibuat! Selamat datang di SmartFalah.');
    }

    public function keluar(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}
