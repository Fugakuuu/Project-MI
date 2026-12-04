<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pembayaran extends Model
{
    protected $table = 'pembayaran';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'tagihan_id',
        'siswa_id',
        'metode',
        'jumlah_bayar',
        'tanggal_bayar',
        'bukti_transfer',
        'status',
        'alasan_penolakan',
        'diverifikasi_oleh',
        'diverifikasi_pada',
    ];

    protected function casts(): array
    {
        return [
            'jumlah_bayar' => 'decimal:2',
            'tanggal_bayar' => 'date',
            'diverifikasi_pada' => 'datetime',
        ];
    }

    public function tagihan(): BelongsTo
    {
        return $this->belongsTo(Tagihan::class, 'tagihan_id');
    }

    public function siswa(): BelongsTo
    {
        return $this->belongsTo(Siswa::class, 'siswa_id');
    }

    public function verifikator(): BelongsTo
    {
        return $this->belongsTo(Pengguna::class, 'diverifikasi_oleh');
    }

    public function getLabelStatusAttribute(): string
    {
        return match ($this->status) {
            'approved' => 'Pembayaran Lunas',
            'rejected' => 'Bukti Transfer Ditolak',
            default => 'Menunggu Verifikasi',
        };
    }

    public function getLabelMetodeAttribute(): string
    {
        return $this->metode === 'cash' ? 'Tunai' : 'Transfer Bank';
    }
}
