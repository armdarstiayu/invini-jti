<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Aset;
use App\Models\OpnameFisik;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class OpnameFisikController extends Controller
{
    public function index()
    {
        // Get all assets
        $asets = Aset::with(['laboratorium'])->get();

        // Get the latest opname for each asset
        $latestOpnames = OpnameFisik::select('id_aset', 'kondisi_aktual', 'tanggal_pengecekan')
            ->orderBy('tanggal_pengecekan', 'desc')
            ->get()
            ->groupBy('id_aset');

        $data = $asets->map(function ($aset) use ($latestOpnames) {
            $latest = $latestOpnames->get($aset->id_aset)?->first();
            
            return [
                'id' => $aset->id_aset,
                'namaAset' => $aset->nama_aset,
                'nomorSeri' => $aset->kode_aset,
                'lokasi' => $aset->laboratorium ? $aset->laboratorium->nama_laboratorium : 'Tidak ada lokasi',
                'statusSistem' => $aset->status,
                'kondisiAktual' => $latest ? $latest->kondisi_aktual : 'Belum Dicek',
                'tanggalPengecekan' => $latest ? $latest->tanggal_pengecekan : null,
            ];
        });

        return response()->json([
            'status' => true,
            'message' => 'Berhasil mengambil data opname fisik',
            'data' => $data
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'id_aset' => 'required|exists:aset,id_aset',
            'kondisi_aktual' => 'required|in:Sesuai,Belum Dicek,Tidak Sesuai'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        $opname = OpnameFisik::create([
            'id_aset' => $request->id_aset,
            'id_pemeriksa' => auth()->id(),
            'kondisi_aktual' => $request->kondisi_aktual,
            'tanggal_pengecekan' => now()->toDateString()
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Berhasil menyimpan verifikasi opname fisik',
            'data' => $opname
        ], 201);
    }
}
