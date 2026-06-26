<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Laboratorium extends Model
{
    use HasFactory;

    protected $table = 'laboratorium';
    protected $primaryKey = 'id_laboratorium';
    
    protected $fillable = [
        'nama_lab',
        'lokasi',
    ];

    public function aset()
    {
        return $this->hasMany(Aset::class, 'id_laboratorium', 'id_laboratorium');
    }
}
