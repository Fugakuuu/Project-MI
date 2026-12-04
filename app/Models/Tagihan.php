<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Tagihan extends Model
{
    protected $table = 'tagihan';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';

    public const BULAN = [
        1 => 'Januari',
        2 => 'Februari',
        3 => 'Maret',
        4 => 'April',
        5 => 'Mei',
        6 => 'Juni',
        7 => 'Juli',
        8 => 'Agustus',
        9 => 'September',
        10 => 'Oktober',
        11 => 'November',
        12 => 'Desember',
    ];

    protected $fillable = [
        'siswa_id',
        'kategori_id',
        'bulan',
        'tahun',
        'nominal',
        'jatuh_tempo',
        'status',
        'dibuat_oleh',
    ];

    protected function casts(): array
    {
        return [
            'bulan' => 'integer',
            'tahun' => 'integer',
            'nominal' => 'decimal:2',
            'jatuh_tempo' => 'date',
        ];
    }

    public function siswa(): BelongsTo
    {
        return $this->belongsTo(Siswa::class, 'siswa_id');
    }

    public function kategori(): BelongsTo
    {
        return $this->belongsTo(KategoriTagihan::class, 'kategori_id');
    }

    public function pembuat(): BelongsTo
    {
        return $this->belongsTo(Pengguna::class, 'dibuat_oleh');
    }

    public function daftarPembayaran(): HasMany
    {
        return $this->hasMany(Pembayaran::class, 'tagihan_id');
    }

    public function pembayaranTerakhir(): HasOne
    {
        return $this->hasOne(Pembayaran::class, 'tagihan_id')->latestOfMany('id');
    }

    public function getLabelPeriodeAttribute(): string
    {
        if ($this->bulan && isset(self::BULAN[$this->bulan])) {
            return self::BULAN[$this->bulan] . ' ' . $this->tahun;
        }

        return 'Tahun ' . $this->tahun;
    }

    public function getLabelStatusAttribute(): string
    {
        return match ($this->status) {
            'paid' => 'Lunas',
            'pending' => 'Menunggu Verifikasi',
            'rejected' => 'Bukti Transfer Ditolak',
            default => 'Belum Lunas',
        };
    }

    /**
     * BR-03: Cek apakah tagihan SPP ini terhalang tagihan SPP bulan sebelumnya yang belum lunas.
     */
    public function dapatkanTagihanPenghalang(): ?self
    {
        if ($this->kategori?->nama !== 'SPP' || !$this->bulan) {
            return null;
        }

        return self::query()
            ->where('siswa_id', $this->siswa_id)
            ->where('kategori_id', $this->kategori_id)
            ->where('status', '!=', 'paid')
            ->where(function ($query) {
                $query->where('tahun', '<', $this->tahun)
                    ->orWhere(function ($q) {
                        $q->where('tahun', '=', $this->tahun)
                            ->where('bulan', '<', $this->bulan);
                    });
            })
            ->orderBy('tahun', 'asc')
            ->orderBy('bulan', 'asc')
            ->first();
    }
}
