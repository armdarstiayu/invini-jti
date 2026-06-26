<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Aset;
use App\Models\Laboratorium;
use App\Models\LaporanKerusakan;
use App\Models\PemindahanAset;
use App\Traits\ApiResponse;

class DashboardController extends Controller
{
    use ApiResponse;

    public function getStats()
    {
        // 1. Summary Stats
        $totalAset = Aset::count();
        $tersedia = Aset::where('status', 'stok')->count();
        $digunakan = Aset::where('status', 'digunakan')->count();
        $rusak = Aset::where('status', 'rusak')->count();
        
        // Simulating "Stok Menipis" as a random small number or specific query. For now, we'll hardcode or use a simple logic.
        $stokMenipis = 0; // Or calculate based on categories

        $stats = [
            'total' => $totalAset,
            'tersedia' => $tersedia,
            'digunakan' => $digunakan,
            'rusak' => $rusak,
            'stok_menipis' => $stokMenipis,
        ];

        // 2. Pie Chart Data
        $pieData = [
            ['name' => 'Tersedia', 'value' => $tersedia, 'key' => 'success'],
            ['name' => 'Digunakan', 'value' => $digunakan, 'key' => 'info'],
            ['name' => 'Rusak', 'value' => $rusak, 'key' => 'danger'],
            ['name' => 'Stok Menipis', 'value' => $stokMenipis, 'key' => 'warning'],
        ];

        // 3. Bar Chart Data (Distribusi Lab)
        $barData = Laboratorium::withCount('aset')->get()->map(function($lab) {
            return [
                'name' => $lab->nama_lab,
                'Aset' => $lab->aset_count
            ];
        });

        // 4. Laporan Kerusakan Terbaru
        $damageReports = LaporanKerusakan::with(['aset.laboratorium', 'pelapor'])
            ->orderBy('created_at', 'desc')
            ->limit(3)
            ->get()
            ->map(function($laporan) {
                return [
                    'id' => $laporan->id_laporan,
                    'item' => $laporan->aset ? $laporan->aset->nama_aset . ' (' . $laporan->deskripsi_kerusakan . ')' : 'Aset Dihapus',
                    'location' => $laporan->aset && $laporan->aset->laboratorium ? $laporan->aset->laboratorium->nama_lab : 'Unknown',
                    'reportedBy' => $laporan->pelapor ? $laporan->pelapor->name : 'Unknown',
                    'status' => $laporan->status,
                    'time' => $laporan->created_at->diffForHumans(),
                ];
            });

        // 5. Aktivitas Terbaru (Menggunakan PemindahanAset sebagai sampel audit log)
        $recentActivities = PemindahanAset::with(['aset', 'labAsal', 'labTujuan'])
            ->orderBy('created_at', 'desc')
            ->limit(4)
            ->get()
            ->map(function($pemindahan) {
                return [
                    'id' => $pemindahan->id_pemindahan,
                    'user' => 'Sistem / PIC', // Sebaiknya diambil dari relasi user jika ada
                    'action' => 'memindahkan ' . ($pemindahan->aset->nama_aset ?? 'Aset'),
                    'target' => 'dari ' . ($pemindahan->labAsal->nama_lab ?? 'Unknown') . ' ke ' . ($pemindahan->labTujuan->nama_lab ?? 'Unknown'),
                    'time' => $pemindahan->created_at->diffForHumans(),
                    'type' => 'move'
                ];
            });

        return $this->successResponse([
            'stats' => $stats,
            'pieData' => $pieData,
            'barData' => $barData,
            'damageReports' => $damageReports,
            'recentActivities' => $recentActivities
        ], 'Berhasil mengambil data dashboard');
    }
}
