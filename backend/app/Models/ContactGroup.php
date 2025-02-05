<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContactGroup extends Model
{
    use HasFactory, Auditable;

    protected $fillable = [
        'name',
        'description',
        'created_by'
    ];

    public function contacts()
    {
        return $this->belongsToMany(Contact::class, 'contact_group_members', 'group_id', 'contact_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
