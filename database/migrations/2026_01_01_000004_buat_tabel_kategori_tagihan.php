<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kategori_tagihan', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 50)->unique(); // SPP, LKS
            $table->string('tipe', 20)->default('monthly'); // monthly | once
            $table->timestamp('dibuat_pada')->nullable();
            $table->timestamp('diperbarui_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kategori_tagihan');
    }
};
