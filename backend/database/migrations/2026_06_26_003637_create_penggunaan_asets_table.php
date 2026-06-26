<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('penggunaan_aset', function (Blueprint $table) {
            $table->id('id_penggunaan');
            $table->unsignedBigInteger('id_aset');
            $table->unsignedBigInteger('id_peminjam');
            $table->string('tujuan_penggunaan')->nullable();
            $table->date('tanggal_mulai');
            $table->date('estimasi_selesai');
            $table->text('keperluan')->nullable();
            $table->text('keterangan')->nullable();
            $table->enum('status', ['menunggu', 'aktif', 'selesai', 'terlambat'])->default('menunggu');
            $table->timestamps();

            $table->foreign('id_aset')->references('id_aset')->on('aset')->onDelete('cascade');
            $table->foreign('id_peminjam')->references('id')->on('users')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('penggunaan_aset');
    }
};
