<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PemindahanAset;
use App\Models\Aset;
use App\Models\Laboratorium;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PemindahanAsetController extends Controller
{
    public function index()
    {
        $pemindahan = PemindahanAset::with(['aset', 'labAsal', 'labTujuan'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => true,
            'message' => 'Berhasil mengambil data pemindahan aset',
            'data' => $pemindahan->map(function ($item) {
                return [
                    'id' => $item->id_pemindahan,
                    'namaAset' => $item->aset ? $item->aset->nama_aset : 'Unknown',
                    'lokasiAsal' => $item->labAsal ? $item->labAsal->nama_laboratorium : 'Unknown',
                    'lokasiTujuan' => $item->labTujuan ? $item->labTujuan->nama_laboratorium : 'Unknown',
                    'tanggal' => $item->tanggal_pemindahan,
                    'status' => ucfirst($item->status),
                    'keterangan' => $item->alasan
                ];
            })
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'id_aset' => 'required|exists:aset,id_aset',
            'id_lab_asal' => 'required|exists:laboratorium,id_laboratorium',
            'id_lab_tujuan' => 'required|exists:laboratorium,id_laboratorium',
            'tanggal' => 'required|date',
            'keterangan' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        $pemindahan = PemindahanAset::create([
            'id_aset' => $request->id_aset,
            'id_lab_asal' => $request->id_lab_asal,
            'id_lab_tujuan' => $request->id_lab_tujuan,
            'tanggal_pemindahan' => $request->tanggal,
            'alasan' => $request->keterangan,
            'status' => 'menunggu' // default status
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Pemindahan aset berhasil diajukan',
            'data' => $pemindahan
        ], 201);
    }
}
