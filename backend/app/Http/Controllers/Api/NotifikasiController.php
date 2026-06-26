<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notifikasi;
use Illuminate\Http\Request;

class NotifikasiController extends Controller
{
    /**
     * Get all notifications for the authenticated user.
     */
    public function index()
    {
        $notifikasi = Notifikasi::where('id_user', auth()->id())
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => true,
            'message' => 'Berhasil mengambil data notifikasi',
            'data' => $notifikasi->map(function ($notif) {
                return [
                    'id' => $notif->id_notif,
                    'judul' => $notif->judul,
                    'pesan' => $notif->pesan,
                    'waktu' => $notif->created_at->diffForHumans(),
                    'isRead' => (bool) $notif->is_read,
                    'tipe' => $this->determineTipe($notif->judul) // Helper function
                ];
            })
        ]);
    }

    /**
     * Mark a specific notification as read.
     */
    public function markAsRead($id)
    {
        $notifikasi = Notifikasi::where('id_notif', $id)
            ->where('id_user', auth()->id())
            ->first();

        if (!$notifikasi) {
            return response()->json([
                'status' => false,
                'message' => 'Notifikasi tidak ditemukan'
            ], 404);
        }

        $notifikasi->is_read = true;
        $notifikasi->save();

        return response()->json([
            'status' => true,
            'message' => 'Notifikasi ditandai sudah dibaca',
            'data' => $notifikasi
        ]);
    }

    /**
     * Mark all notifications as read for the user.
     */
    public function markAllAsRead()
    {
        Notifikasi::where('id_user', auth()->id())
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json([
            'status' => true,
            'message' => 'Semua notifikasi ditandai sudah dibaca'
        ]);
    }

    /**
     * Helper to determine type based on title (to map to frontend icons)
     */
    private function determineTipe($judul)
    {
        $judulLower = strtolower($judul);
        if (strpos($judulLower, 'persetujuan') !== false || strpos($judulLower, 'disetujui') !== false) {
            return 'approval';
        }
        if (strpos($judulLower, 'peringatan') !== false || strpos($judulLower, 'terlambat') !== false) {
            return 'warning';
        }
        if (strpos($judulLower, 'sistem') !== false || strpos($judulLower, 'maintenance') !== false) {
            return 'system';
        }
        return 'info'; // default
    }
}
