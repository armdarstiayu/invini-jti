<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pemindahan_aset', function (Blueprint $table) {
            $table->id('id_pemindahan');
            $table->unsignedBigInteger('id_aset');
            $table->unsignedBigInteger('id_lab_asal');
            $table->unsignedBigInteger('id_lab_tujuan');
            $table->enum('status', ['menunggu', 'disetujui', 'ditolak'])->default('menunggu');
            $table->text('alasan')->nullable();
            $table->date('tanggal_pemindahan');
            $table->timestamps();

            $table->foreign('id_aset')->references('id_aset')->on('aset')->onDelete('cascade');
            $table->foreign('id_lab_asal')->references('id_laboratorium')->on('laboratorium')->onDelete('cascade');
            $table->foreign('id_lab_tujuan')->references('id_laboratorium')->on('laboratorium')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pemindahan_aset');
    }
};
