<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('laporan_kerusakan', function (Blueprint $table) {
            $table->id('id_laporan');
            $table->unsignedBigInteger('id_aset');
            $table->unsignedBigInteger('id_pelapor');
            $table->unsignedBigInteger('id_teknisi')->nullable();
            $table->text('deskripsi_kerusakan');
            $table->enum('status', ['menunggu', 'diproses', 'selesai', 'ditolak'])->default('menunggu');
            $table->date('tanggal_laporan');
            $table->timestamps();

            $table->foreign('id_aset')->references('id_aset')->on('aset')->onDelete('cascade');
            $table->foreign('id_pelapor')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('id_teknisi')->references('id')->on('users')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('laporan_kerusakan');
    }
};
