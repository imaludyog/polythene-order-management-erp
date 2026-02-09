<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Material extends Model
{
    protected $fillable = [
        'name',
        'code',
        'unit',
        'opening_stock',
        'current_qty',
        'min_qty',
        'remarks',
    ];

    public function transactions()
    {
        return $this->hasMany(MaterialTransaction::class);
    }
}
