<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Kategori;
use App\Models\Laboratorium;
use App\Traits\ApiResponse;

class MasterDataController extends Controller
{
    use ApiResponse;

    public function getKategori()
    {
        $kategori = Kategori::all();
        return $this->successResponse($kategori, 'Berhasil mengambil data kategori');
    }

    public function getLaboratorium()
    {
        $laboratorium = Laboratorium::all();
        return $this->successResponse($laboratorium, 'Berhasil mengambil data laboratorium');
    }
}
