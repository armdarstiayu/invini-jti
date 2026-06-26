<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PenggunaanAset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PenggunaanAsetController extends Controller
{
    public function index()
    {
        $penggunaan = PenggunaanAset::with(['aset', 'peminjam'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => true,
            'message' => 'Berhasil mengambil data penggunaan aset',
            'data' => $penggunaan->map(function ($item) {
                return [
                    'id' => $item->id_penggunaan,
                    'namaAset' => $item->aset ? $item->aset->nama_aset : 'Unknown',
                    'peminjam' => $item->peminjam ? $item->peminjam->name : 'Unknown',
                    'tanggalMulai' => $item->tanggal_mulai,
                    'estimasiSelesai' => $item->estimasi_selesai,
                    'status' => ucfirst($item->status),
                    'tujuanPenggunaan' => $item->tujuan_penggunaan,
                    'keperluan' => $item->keperluan,
                    'keterangan' => $item->keterangan
                ];
            })
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'id_aset' => 'required|exists:aset,id_aset',
            'tujuan_penggunaan' => 'nullable|string',
            'tanggal_mulai' => 'required|date',
            'tanggal_selesai' => 'required|date|after_or_equal:tanggal_mulai',
            'keperluan' => 'nullable|string',
            'keterangan' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        $penggunaan = PenggunaanAset::create([
            'id_aset' => $request->id_aset,
            'id_peminjam' => auth()->id(),
            'tujuan_penggunaan' => $request->tujuan_penggunaan,
            'tanggal_mulai' => $request->tanggal_mulai,
            'estimasi_selesai' => $request->tanggal_selesai,
            'keperluan' => $request->keperluan,
            'keterangan' => $request->keterangan,
            'status' => 'menunggu'
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Berhasil mengajukan penggunaan aset',
            'data' => $penggunaan
        ], 201);
    }
}
