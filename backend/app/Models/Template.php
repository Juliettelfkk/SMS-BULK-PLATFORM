<?php

namespace App\Models;

use App\Enums\TemplateLanguage;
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
       
    ];

    protected $casts = [
        'language' => TemplateLanguage::class,
        'variables' => 'array',
    ];

    public function creator()
    {
        return $this->belongsTo(User::class);
    }


}
