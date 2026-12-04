<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Siswa extends Model
{
    protected $table = 'siswa';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'nisn',
        'nama',
        'kelas_id',
        'pengguna_wali_id',
        'status_yatim',
        'catatan',
    ];

    protected function casts(): array
    {
        return [
            'status_yatim' => 'boolean',
        ];
    }

    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class, 'kelas_id');
    }

    public function penggunaWali(): BelongsTo
    {
        return $this->belongsTo(Pengguna::class, 'pengguna_wali_id');
    }

    public function daftarTagihan(): HasMany
    {
        return $this->hasMany(Tagihan::class, 'siswa_id');
    }

    public function daftarPembayaran(): HasMany
    {
        return $this->hasMany(Pembayaran::class, 'siswa_id');
    }
}
