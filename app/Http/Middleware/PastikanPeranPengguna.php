<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PastikanPeranPengguna
{
    public function handle(Request $request, Closure $next, string $peran): Response
    {
        $pengguna = $request->user();

        if (!$pengguna) {
            return redirect()->route('login');
        }

        if ($pengguna->peran !== $peran) {
            return $pengguna->adalahAdmin()
                ? redirect('/admin')
                : redirect()->route('dashboard');
        }

        return $next($request);
    }
}
