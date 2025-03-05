<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContactFile extends Model
{
    use HasFactory;

    protected $fillable = [
        'original_name',
        'filename',
        'mime_type',
        'size',
        'path',
        'uploaded_by',
    ];

    /**
     * Get the download URL for the file
     *
     * @return string
     */
    public function getDownloadUrl()
    {
        return route('api.contact-files.download', $this->id);
    }

    /**
     * Get the user that uploaded the file
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    /**
     * Get the campaigns associated with this file
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsToMany
     */
    public function campagnes()
    {
        return $this->belongsToMany(Campagne::class, 'campagne_contact_file')
            ->withTimestamps();
    }
}