<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PenggunaanAset extends Model
{
    use HasFactory;

    protected $table = 'penggunaan_aset';
    protected $primaryKey = 'id_penggunaan';

    protected $fillable = [
        'id_aset',
        'id_peminjam',
        'tujuan_penggunaan',
        'tanggal_mulai',
        'estimasi_selesai',
        'keperluan',
        'keterangan',
        'status',
    ];

    public function aset()
    {
        return $this->belongsTo(Aset::class, 'id_aset', 'id_aset');
    }

    public function peminjam()
    {
        return $this->belongsTo(User::class, 'id_peminjam', 'id');
    }
}
