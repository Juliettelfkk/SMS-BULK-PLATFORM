<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Campagne extends Model
{
    use HasFactory, Auditable;

    protected $fillable = [
        'name',
        'description',
        'template_id',
        'status',
        'scheduled_at',
        'created_by',
        'type_id'
    ];

    protected $casts = [
        'scheduled_at' => 'datetime'
    ];

    public function template()
    {
        return $this->belongsTo(Template::class);
    }

    public function contacts()
    {
        return $this->belongsToMany(Contact::class, 'campagne_contacts')
            ->withPivot('status', 'sent_at')
            ->withTimestamps();
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function type()
    {
        return $this->belongsTo(Type::class);
    }
}
