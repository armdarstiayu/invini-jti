<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LaporanKerusakan;
use App\Models\Aset;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;

class LaporanKerusakanController extends Controller
{
    use ApiResponse;

    public function index()
    {
        $laporans = LaporanKerusakan::with(['aset', 'pelapor', 'teknisi'])->get();
        return $this->successResponse($laporans, 'Berhasil mengambil data laporan kerusakan');
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'id_aset' => 'required|integer|exists:aset,id_aset',
            'deskripsi_kerusakan' => 'required|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validasi gagal', 422, $validator->errors());
        }

        $laporan = LaporanKerusakan::create([
            'id_aset' => $request->id_aset,
            'id_pelapor' => Auth::id(),
            'deskripsi_kerusakan' => $request->deskripsi_kerusakan,
            'tanggal_laporan' => now()->toDateString(),
            'status' => 'menunggu'
        ]);

        Aset::where('id_aset', $request->id_aset)->update(['status' => 'rusak']);

        return $this->successResponse($laporan, 'Laporan kerusakan berhasil dibuat', 201);
    }
    
    public function updateStatus(Request $request, $id)
    {
        $laporan = LaporanKerusakan::find($id);
        if (!$laporan) {
            return $this->errorResponse('Laporan tidak ditemukan', 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:selesai,diperbaiki,menunggu'
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validasi gagal', 422, $validator->errors());
        }

        $laporan->update([
            'status' => $request->status,
            'id_teknisi' => Auth::id()
        ]);

        if ($request->status === 'selesai') {
             Aset::where('id_aset', $laporan->id_aset)->update(['status' => 'stok']);
        }

        return $this->successResponse($laporan, 'Status laporan berhasil diperbarui');
    }
}
