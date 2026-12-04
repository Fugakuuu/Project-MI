<?php

namespace App\Models;

use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Pengguna extends Authenticatable implements FilamentUser
{
    use HasFactory, Notifiable;

    protected $table = 'pengguna';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'nama',
        'nama_pengguna',
        'telepon',
        'email',
        'peran',
        'kata_sandi',
    ];

    protected $hidden = [
        'kata_sandi',
        'ingat_token',
    ];

    protected function casts(): array
    {
        return [
            'email_terverifikasi_pada' => 'datetime',
            'kata_sandi' => 'hashed',
        ];
    }

    public function getAuthPassword(): string
    {
        return $this->kata_sandi;
    }

    public function getAuthPasswordName(): string
    {
        return 'kata_sandi';
    }

    public function getRememberTokenName(): string
    {
        return 'ingat_token';
    }

    public function canAccessPanel(Panel $panel): bool
    {
        return $this->peran === 'admin';
    }

    public function adalahAdmin(): bool
    {
        return $this->peran === 'admin';
    }

    public function adalahWali(): bool
    {
        return $this->peran === 'parent';
    }

    public function daftarSiswa(): HasMany
    {
        return $this->hasMany(Siswa::class, 'pengguna_wali_id');
    }
}
