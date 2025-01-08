<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Template extends Model
{
    use HasFactory , Auditable;
    protected $fillable = [
        'name',
        'content',
        'type',
        'variables',
        'language',
        'character_count', 
        'user_id', 
    ];

    protected $casts = [
        'variables' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }


}
