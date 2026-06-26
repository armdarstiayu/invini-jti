<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OpnameFisik extends Model
{
    use HasFactory;

    protected $table = 'opname_fisik';
    protected $primaryKey = 'id_opname';

    protected $fillable = [
        'id_aset',
        'id_pemeriksa',
        'kondisi_aktual',
        'tanggal_pengecekan',
    ];

    public function aset()
    {
        return $this->belongsTo(Aset::class, 'id_aset', 'id_aset');
    }

    public function pemeriksa()
    {
        return $this->belongsTo(User::class, 'id_pemeriksa', 'id');
    }
}
