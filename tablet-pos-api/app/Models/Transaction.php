<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    protected $fillable = [
        'user_id', 
        'total', 
        'paid', 
        'change',
        'customer_name',
        'payment_method',
        'payment_proof' // <--- WAJIB DITAMBAHKAN
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function items()
    {
        return $this->hasMany(TransactionItem::class);
    }
}
