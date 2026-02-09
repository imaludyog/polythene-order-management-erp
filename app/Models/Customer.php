<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    protected $fillable = [
        'code',
        'name',
        'company',
        'email',
        'phone',
        'address',
        'credit_limit',
        'remarks',
        'user_id', // ADD THIS LINE
    ];

    // ADD THESE RELATIONSHIPS
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }
}