<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Chat extends Model
{
    use HasFactory;

    protected $table = 'chat';
    protected $primaryKey = 'id_chat';
    
    protected $fillable = [
        'id_pengirim',
        'id_penerima',
        'pesan',
        'is_read',
    ];

    public function pengirim()
    {
        return $this->belongsTo(User::class, 'id_pengirim', 'id');
    }

    public function penerima()
    {
        return $this->belongsTo(User::class, 'id_penerima', 'id');
    }
}
