<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('aset', function (Blueprint $table) {
            $table->id('id_aset');
            $table->unsignedBigInteger('id_kategori');
            $table->unsignedBigInteger('id_laboratorium');
            $table->string('nama_aset');
            $table->string('kode_aset')->unique();
            $table->enum('status', ['stok', 'digunakan', 'rusak'])->default('stok');
            $table->timestamps();

            $table->foreign('id_kategori')->references('id_kategori')->on('kategori')->onDelete('cascade');
            $table->foreign('id_laboratorium')->references('id_laboratorium')->on('laboratorium')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aset');
    }
};
