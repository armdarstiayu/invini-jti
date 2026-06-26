<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Aset extends Model
{
    use HasFactory;

    protected $table = 'aset';
    protected $primaryKey = 'id_aset';
    
    protected $fillable = [
        'id_kategori',
        'id_laboratorium',
        'nama_aset',
        'kode_aset',
        'status',
    ];

    public function kategori()
    {
        return $this->belongsTo(Kategori::class, 'id_kategori', 'id_kategori');
    }

    public function laboratorium()
    {
        return $this->belongsTo(Laboratorium::class, 'id_laboratorium', 'id_laboratorium');
    }

    public function laporanKerusakan()
    {
        return $this->hasMany(LaporanKerusakan::class, 'id_aset', 'id_aset');
    }

    public function pemindahanAset()
    {
        return $this->hasMany(PemindahanAset::class, 'id_aset', 'id_aset');
    }
}
