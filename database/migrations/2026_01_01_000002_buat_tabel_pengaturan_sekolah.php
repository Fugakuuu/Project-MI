<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengaturan_sekolah', function (Blueprint $table) {
            $table->id();
            $table->string('nama_sekolah')->default('MI Nurul Falah');
            $table->string('tahun_ajaran', 30)->default('2026 / 2027');
            $table->string('nama_bank', 80)->default('Bank BRI');
            $table->string('no_rekening', 50)->default('0123-4567-8910-112');
            $table->string('atas_nama_rekening', 120)->default('MI Nurul Falah');
            $table->decimal('nominal_spp_default', 12, 2)->default(55000);
            $table->decimal('nominal_lks_default', 12, 2)->default(150000);
            $table->timestamp('dibuat_pada')->nullable();
            $table->timestamp('diperbarui_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengaturan_sekolah');
    }
};
