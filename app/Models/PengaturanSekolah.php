<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PengaturanSekolah extends Model
{
    protected $table = 'pengaturan_sekolah';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'nama_sekolah',
        'tahun_ajaran',
        'nama_bank',
        'no_rekening',
        'atas_nama_rekening',
        'nominal_spp_default',
        'nominal_lks_default',
    ];

    protected function casts(): array
    {
        return [
            'nominal_spp_default' => 'decimal:2',
            'nominal_lks_default' => 'decimal:2',
        ];
    }

    public static function saatIni(): ?self
    {
        return self::first();
    }
}
