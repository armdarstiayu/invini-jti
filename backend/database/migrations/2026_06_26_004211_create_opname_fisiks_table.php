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
        Schema::create('opname_fisik', function (Blueprint $table) {
            $table->id('id_opname');
            $table->unsignedBigInteger('id_aset');
            $table->unsignedBigInteger('id_pemeriksa');
            $table->enum('kondisi_aktual', ['Sesuai', 'Belum Dicek', 'Tidak Sesuai'])->default('Belum Dicek');
            $table->date('tanggal_pengecekan');
            $table->timestamps();

            $table->foreign('id_aset')->references('id_aset')->on('aset')->onDelete('cascade');
            $table->foreign('id_pemeriksa')->references('id')->on('users')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('opname_fisik');
    }
};
