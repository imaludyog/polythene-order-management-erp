<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MaterialTransaction extends Model
{
   protected $fillable = ['material_id','type','qty','reference_type','reference_no','note'];

    public function material()
    {
        return $this->belongsTo(Material::class);
    } 
}
