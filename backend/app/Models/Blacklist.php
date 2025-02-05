<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Blacklist extends Model
{
    use HasFactory, Auditable;

    protected $fillable = [
        'contact_id',
        'campagne_id',
        'reason',
        'block_all_campaigns'
    ];

    protected $casts = [
        'block_all_campaigns' => 'boolean'
    ];

    public function contact()
    {
        return $this->belongsTo(Contact::class);
    }

    public function campagne()
    {
        return $this->belongsTo(Campagne::class);
    }
}