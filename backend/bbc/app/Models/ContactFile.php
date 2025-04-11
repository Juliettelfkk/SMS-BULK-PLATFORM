<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContactFile extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'original_filename',
        'type',
        'total_contacts',
        'imported_count',
        'status',
        'error_message',
        'user_id'
    ];

    /**
     * Get the contacts associated with this file.
     */
    public function contacts()
    {
        return $this->hasMany(Contact::class);
    }

    /**
     * Get the user who uploaded this file.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
