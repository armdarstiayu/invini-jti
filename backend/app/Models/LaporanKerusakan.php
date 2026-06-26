<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LaporanKerusakan extends Model
{
    use HasFactory;

    protected $table = 'laporan_kerusakan';
    protected $primaryKey = 'id_laporan';
    
    protected $fillable = [
        'id_aset',
        'id_pelapor',
        'id_teknisi',
        'deskripsi_kerusakan',
        'status',
        'tanggal_laporan',
    ];

    public function aset()
    {
        return $this->belongsTo(Aset::class, 'id_aset', 'id_aset');
    }

    public function pelapor()
    {
        return $this->belongsTo(User::class, 'id_pelapor', 'id');
    }

    public function teknisi()
    {
        return $this->belongsTo(User::class, 'id_teknisi', 'id');
    }
}
