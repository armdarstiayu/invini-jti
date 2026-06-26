<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PemindahanAset;
use App\Models\PenggunaanAset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PersetujuanAsetController extends Controller
{
    public function index()
    {
        // Get all pending penggunaans
        $penggunaans = PenggunaanAset::with(['aset', 'peminjam'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => 'penggunaan_' . $item->id_penggunaan,
                    'tipe' => 'Penggunaan Aset',
                    'namaTeknisi' => $item->peminjam ? $item->peminjam->name : 'Unknown',
                    'namaAset' => $item->aset ? $item->aset->nama_aset : 'Unknown',
                    'tujuan' => $item->tujuan_penggunaan,
                    'waktuPeminjaman' => $item->tanggal_mulai . ' s/d ' . $item->estimasi_selesai,
                    'status' => ucfirst($item->status),
                    'catatan' => $item->keterangan,
                    'created_at' => $item->created_at
                ];
            });

        // Get all pending pemindahans
        $pemindahans = PemindahanAset::with(['aset', 'labAsal', 'labTujuan'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => 'pemindahan_' . $item->id_pemindahan,
                    'tipe' => 'Pemindahan Aset',
                    'namaTeknisi' => 'Sistem/Admin', // You can join with user if pemindahan has user id
                    'namaAset' => $item->aset ? $item->aset->nama_aset : 'Unknown',
                    'tujuan' => ($item->labAsal ? $item->labAsal->nama_laboratorium : 'Unknown') . ' -> ' . ($item->labTujuan ? $item->labTujuan->nama_laboratorium : 'Unknown'),
                    'waktuPeminjaman' => $item->tanggal_pemindahan,
                    'status' => ucfirst($item->status),
                    'catatan' => $item->alasan,
                    'created_at' => $item->created_at
                ];
            });

        // Merge and sort
        $merged = collect($penggunaans)->merge($pemindahans)->sortByDesc('created_at')->values();

        return response()->json([
            'status' => true,
            'message' => 'Berhasil mengambil data persetujuan',
            'data' => $merged
        ]);
    }

    public function action(Request $request, $id)
    {
        $request->validate([
            'action' => 'required|in:approve,reject',
            'catatan' => 'nullable|string'
        ]);

        $action = $request->action === 'approve' ? 'disetujui' : 'ditolak';

        if (str_starts_with($id, 'penggunaan_')) {
            $realId = str_replace('penggunaan_', '', $id);
            $item = PenggunaanAset::find($realId);
            if (!$item) return response()->json(['message' => 'Not found'], 404);
            
            $item->status = $action;
            if ($request->catatan) {
                $item->keterangan = $request->catatan;
            }
            $item->save();

        } else if (str_starts_with($id, 'pemindahan_')) {
            $realId = str_replace('pemindahan_', '', $id);
            $item = PemindahanAset::find($realId);
            if (!$item) return response()->json(['message' => 'Not found'], 404);
            
            $item->status = $action;
            if ($request->catatan) {
                $item->alasan = $request->catatan;
            }
            $item->save();
            
            // If approved, update aset's lab
            if ($action === 'disetujui') {
                $aset = $item->aset;
                if ($aset) {
                    $aset->id_laboratorium = $item->id_lab_tujuan;
                    $aset->save();
                }
            }
        } else {
            return response()->json(['message' => 'Invalid ID format'], 400);
        }

        return response()->json([
            'status' => true,
            'message' => 'Berhasil memproses pengajuan',
        ]);
    }
}
