<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KategoriTagihan extends Model
{
    protected $table = 'kategori_tagihan';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = ['nama', 'tipe'];

    public function daftarTagihan(): HasMany
    {
        return $this->hasMany(Tagihan::class, 'kategori_id');
    }
}
