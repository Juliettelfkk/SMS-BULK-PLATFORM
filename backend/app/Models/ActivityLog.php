<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'action',
        'user_id',
        'role_id',
        'entity_type',
        'entity_id',
        'changes',
        'performed_at',
    ];
    protected $casts = [
        'changes' => 'array',
        'performed_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function role()
    {
        return $this->belongsTo(Role::class);
    }

    public function entity()
    {
        return $this->morphTo();
        //Polymorphic relationships allow a model to belong to multiple different models  on a single association.
    }

    public function getActionAttribute($value)
    {
        $actions = [
            'created' => 'Created',
            'updated' => 'Updated',
            'deleted' => 'Deleted',
        ];
        return $actions[$value] ?? ucfirst($value);
    }
}
