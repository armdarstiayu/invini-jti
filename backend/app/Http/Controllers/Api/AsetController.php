<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Aset;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Validator;

class AsetController extends Controller
{
    use ApiResponse;

    public function index()
    {
        $asets = Aset::with(['kategori', 'laboratorium'])->get();
        return $this->successResponse($asets, 'Berhasil mengambil data aset');
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nama_aset' => 'required|string|max:255',
            'kode_aset' => 'required|string|max:100|unique:aset,kode_aset',
            'id_kategori' => 'required|integer',
            'id_laboratorium' => 'required|integer',
            'status' => 'required|in:stok,digunakan,rusak'
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validasi gagal', 422, $validator->errors());
        }

        $aset = Aset::create($request->all());
        return $this->successResponse($aset, 'Aset berhasil ditambahkan', 201);
    }
    
    public function show($id)
    {
        $aset = Aset::find($id);
        if (!$aset) {
            return $this->errorResponse('Aset tidak ditemukan', 404);
        }
        return $this->successResponse($aset, 'Detail aset');
    }

    public function update(Request $request, $id)
    {
        $aset = Aset::find($id);
        if (!$aset) {
            return $this->errorResponse('Aset tidak ditemukan', 404);
        }

        $validator = Validator::make($request->all(), [
            'nama_aset' => 'sometimes|string|max:255',
            'kode_aset' => 'sometimes|string|max:100|unique:aset,kode_aset,' . $id . ',id_aset',
            'id_kategori' => 'sometimes|integer',
            'id_laboratorium' => 'sometimes|integer',
            'status' => 'sometimes|in:stok,digunakan,rusak'
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validasi gagal', 422, $validator->errors());
        }

        $aset->update($request->all());
        return $this->successResponse($aset, 'Aset berhasil diupdate');
    }

    public function destroy($id)
    {
        $aset = Aset::find($id);
        if (!$aset) {
            return $this->errorResponse('Aset tidak ditemukan', 404);
        }
        $aset->delete();
        return $this->successResponse(null, 'Aset berhasil dihapus');
    }
}
