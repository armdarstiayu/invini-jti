<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AsetController;
use App\Http\Controllers\Api\LaporanKerusakanController;

use App\Http\Controllers\Api\MasterDataController;
use App\Http\Controllers\Api\DashboardController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    
    // Akses Read-Only yang bisa diakses beberapa role untuk dropdown/monitoring
    Route::get('/dashboard/stats', [DashboardController::class, 'getStats']);
    Route::get('/kategori', [MasterDataController::class, 'getKategori']);
    Route::get('/laboratorium', [MasterDataController::class, 'getLaboratorium']);
    Route::get('/asets', [AsetController::class, 'index']);
    Route::get('/laporan-kerusakan', [LaporanKerusakanController::class, 'index']);

    // Notifikasi
    Route::get('/notifikasi', [\App\Http\Controllers\Api\NotifikasiController::class, 'index']);
    Route::put('/notifikasi/{id}/read', [\App\Http\Controllers\Api\NotifikasiController::class, 'markAsRead']);
    Route::put('/notifikasi/read-all', [\App\Http\Controllers\Api\NotifikasiController::class, 'markAllAsRead']);

    // Chat (Restricted to PIC and Teknisi)
    Route::middleware('role:pic,teknisi')->group(function () {
        Route::get('/chat/group', [\App\Http\Controllers\Api\ChatController::class, 'getGroupMessages']);
        Route::post('/chat', [\App\Http\Controllers\Api\ChatController::class, 'sendMessage']);
    });

    // Pemindahan Aset
    Route::get('/pemindahan-aset', [\App\Http\Controllers\Api\PemindahanAsetController::class, 'index']);
    Route::post('/pemindahan-aset', [\App\Http\Controllers\Api\PemindahanAsetController::class, 'store']);

    // Penggunaan Aset / Peminjaman
    Route::get('/penggunaan-aset', [\App\Http\Controllers\Api\PenggunaanAsetController::class, 'index']);
    Route::post('/penggunaan-aset', [\App\Http\Controllers\Api\PenggunaanAsetController::class, 'store']);

    // Persetujuan Aset
    Route::get('/persetujuan', [\App\Http\Controllers\Api\PersetujuanAsetController::class, 'index']);
    Route::post('/persetujuan/{id}', [\App\Http\Controllers\Api\PersetujuanAsetController::class, 'action']);

    // Opname Fisik
    Route::get('/opname-fisik', [\App\Http\Controllers\Api\OpnameFisikController::class, 'index']);
    Route::post('/opname-fisik', [\App\Http\Controllers\Api\OpnameFisikController::class, 'store']);

    // Gembok Khusus: Master Data Aset (Admin & Kalab)
    Route::middleware('role:admin,kalab')->group(function () {
        Route::post('/asets', [AsetController::class, 'store']);
        Route::get('/asets/{id}', [AsetController::class, 'show']);
        Route::put('/asets/{id}', [AsetController::class, 'update']);
        Route::delete('/asets/{id}', [AsetController::class, 'destroy']);
        
        // Manajemen Pengguna
        Route::get('/users', [\App\Http\Controllers\Api\UserController::class, 'index']);
        Route::post('/users', [\App\Http\Controllers\Api\UserController::class, 'store']);
        Route::put('/users/{id}', [\App\Http\Controllers\Api\UserController::class, 'update']);
        Route::delete('/users/{id}', [\App\Http\Controllers\Api\UserController::class, 'destroy']);
    });

    // Gembok Khusus: Transaksi Pelaporan (Hanya PIC)
    Route::middleware('role:pic')->group(function () {
        Route::post('/laporan-kerusakan', [LaporanKerusakanController::class, 'store']);
    });

    // Gembok Khusus: Penanganan Teknis (Hanya Teknisi)
    Route::middleware('role:teknisi')->group(function () {
        Route::put('/laporan-kerusakan/{id}/status', [LaporanKerusakanController::class, 'updateStatus']);
    });
});
