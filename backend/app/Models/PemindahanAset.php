<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PemindahanAset extends Model
{
    use HasFactory;

    protected $table = 'pemindahan_aset';
    protected $primaryKey = 'id_pemindahan';
    
    protected $fillable = [
        'id_aset',
        'id_lab_asal',
        'id_lab_tujuan',
        'status',
        'alasan',
        'tanggal_pemindahan',
    ];

    public function aset()
    {
        return $this->belongsTo(Aset::class, 'id_aset', 'id_aset');
    }

    public function labAsal()
    {
        return $this->belongsTo(Laboratorium::class, 'id_lab_asal', 'id_laboratorium');
    }

    public function labTujuan()
    {
        return $this->belongsTo(Laboratorium::class, 'id_lab_tujuan', 'id_laboratorium');
    }
}
