<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'code',
        'customer_id',
        // NEW Delivery fields
        'contact_number',
        'delivery_address', 
        'city',
        'state', 
        'postal_code',
        'contact_name',
        'delivery_notes',
        // Existing fields
        'specs',
        'total',
        'status',
        'remarks'
    ];

    protected $casts = [
        'specs' => 'array',
    ];

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function customer()
    {
        return $this->belongsTo(\App\Models\User::class, 'customer_id');
    }
}