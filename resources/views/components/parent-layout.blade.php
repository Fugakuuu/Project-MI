@php($activeStudent = $activeStudent ?? null)
<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title ?? 'Portal Orang Tua' }} — SmartFalah</title>
    <link rel="icon" href="{{ asset('assets/hero-madrasah.jpg') }}">
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="min-h-screen bg-[#f5f8f6] font-sans text-slate-900 antialiased">
    <div class="min-h-screen lg:flex">
        <aside class="hidden w-[260px] shrink-0 flex-col bg-[#075b3d] px-5 py-6 text-white lg:flex">
            <a href="{{ route('dashboard') }}" class="mb-12 flex items-center gap-3 no-underline">
                <span class="grid h-11 w-11 place-items-center rounded-xl bg-white text-xl font-extrabold text-[#08783f] shadow-lg">S</span>
                <span><strong class="block text-xl leading-none tracking-tight">smartfalah</strong><small class="mt-1 block text-[10px] font-semibold text-emerald-100">PORTAL ORANG TUA</small></span>
            </a>
            <nav class="space-y-2" aria-label="Navigasi utama">
                <a href="{{ route('dashboard') }}" class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition hover:bg-white/10 {{ request()->routeIs('dashboard') ? 'bg-white text-[#075b3d] shadow-sm' : 'text-emerald-50' }}">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z"/></svg> Beranda
                </a>
                <a href="{{ route('pembayaran', ['siswa' => $activeStudent?->id]) }}" class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition hover:bg-white/10 {{ request()->routeIs('pembayaran') ? 'bg-white text-[#075b3d] shadow-sm' : 'text-emerald-50' }}">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect width="18" height="14" x="3" y="5" rx="2"/><path stroke-linecap="round" d="M3 10h18m-13 5h3"/></svg> Tagihan & Pembayaran
                </a>
                <a href="{{ route('riwayat', ['siswa' => $activeStudent?->id]) }}" class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition hover:bg-white/10 {{ request()->routeIs('riwayat') ? 'bg-white text-[#075b3d] shadow-sm' : 'text-emerald-50' }}">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l2.5 2.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg> Riwayat Pembayaran
                </a>
            </nav>
            <div class="mt-auto rounded-2xl border border-white/15 bg-white/10 p-4 text-xs leading-relaxed text-emerald-50">
                <p class="mb-1 font-extrabold text-white">Butuh bantuan?</p>
                Hubungi Tata Usaha sekolah untuk bantuan pembayaran.
            </div>
        </aside>

        <div class="min-w-0 flex-1">
            <header class="flex h-[74px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
                <div class="flex items-center gap-3 lg:hidden">
                    <span class="grid h-9 w-9 place-items-center rounded-lg bg-[#075b3d] text-lg font-extrabold text-white">S</span>
                    <strong class="text-lg tracking-tight text-[#075b3d]">smartfalah</strong>
                </div>
                <div class="hidden lg:block"><p class="text-xs font-semibold text-slate-400">Portal Orang Tua /</p><h1 class="text-lg font-extrabold text-slate-800">{{ $title ?? 'Beranda' }}</h1></div>
                <div class="flex items-center gap-3">
                    <div class="hidden text-right sm:block"><p class="text-sm font-extrabold text-slate-800">{{ auth()->user()->name }}</p><p class="text-[11px] font-semibold text-slate-400">Orang Tua Murid</p></div>
                    <div class="grid h-10 w-10 place-items-center rounded-full bg-[#d9f2df] text-sm font-extrabold text-[#075b3d]">{{ strtoupper(substr(auth()->user()->name, 0, 1)) }}</div>
                    <form method="POST" action="{{ route('logout') }}">@csrf<button type="submit" aria-label="Keluar" class="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-red-600"><svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 17l5-5-5-5m5 5H9m3 8H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7"/></svg></button></form>
                </div>
            </header>
            <nav class="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-5 py-2 lg:hidden" aria-label="Navigasi mobile">
                <a href="{{ route('dashboard') }}" class="whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold {{ request()->routeIs('dashboard') ? 'bg-[#e4f5e8] text-[#075b3d]' : 'text-slate-500' }}">Beranda</a>
                <a href="{{ route('pembayaran', ['siswa' => $activeStudent?->id]) }}" class="whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold {{ request()->routeIs('pembayaran') ? 'bg-[#e4f5e8] text-[#075b3d]' : 'text-slate-500' }}">Tagihan</a>
                <a href="{{ route('riwayat', ['siswa' => $activeStudent?->id]) }}" class="whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold {{ request()->routeIs('riwayat') ? 'bg-[#e4f5e8] text-[#075b3d]' : 'text-slate-500' }}">Riwayat</a>
            </nav>
            <main class="mx-auto max-w-[1400px] p-5 sm:p-8">{{ $slot }}</main>
        </div>
    </div>
</body>
</html>
