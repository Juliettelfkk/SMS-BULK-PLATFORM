<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Campagne extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'content',
        'template_id',
        'type_id',
        'status',
        'scheduled_at',
        'schedule_type',
        'cron_expression',
        'contact_files',
        'created_by'
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
        'contact_files' => 'array', // This works for both JSON and JSONB
    ];

    public function template()
    {
        return $this->belongsTo(Template::class);
    }

    public function blacklist(){
        return $this->hasMany(Blacklist::class);
    }

    public function type()
    {
        return $this->belongsTo(Type::class, 'type_id');
    }

    public function contacts()
    {
        return $this->belongsToMany(Contact::class, 'campagne_contacts')
            ->withTimestamps();
    }

    public function ContactGroups()
    {
        return $this->belongsToMany(ContactGroup::class, 'campagne_contact_groups', 'campagne_id', 'group_id')
            ->withTimestamps();
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function getPreviewContentAttribute()
    {
        return $this->content ?? $this->template->content ?? 'No message content available';
    }

    /**
     * Add a contact file to the campaign
     * 
     * @param array $fileData File data to store
     * @return int File ID
     */
    public function addContactFile(array $fileData)
    {
        $contactFiles = $this->contact_files ?? [];

        // Generate a unique ID for this file
        $fileData['id'] = count($contactFiles) > 0 ? max(array_column($contactFiles, 'id')) + 1 : 1;
        $fileData['created_at'] = now()->toISOString();

        $contactFiles[] = $fileData;

        // Save directly to database as proper JSONB 
        // This prevents double-encoding issues
        $this->contact_files = $contactFiles;
        $this->save();
        
        return $fileData['id']; // Return the ID for reference
    }

    /**
     * Remove a contact file from the campaign
     * 
     * @param int $fileId File ID to remove
     * @return bool Success flag
     */
    public function removeContactFile(int $fileId)
    {
        $contactFiles = $this->contact_files ?? [];

        // Find the file with the matching ID
        $filtered = array_filter($contactFiles, function ($file) use ($fileId) {
            return $file['id'] !== $fileId;
        });

        if (count($filtered) === count($contactFiles)) {
            return false; // No files were removed
        }

        $this->contact_files = array_values($filtered); // Reindex the array
        $this->save();

        return true;
    }

    /**
     * Get a contact file by ID
     * 
     * @param int $fileId File ID to retrieve
     * @return array|null File data or null if not found
     */
    public function getContactFile(int $fileId)
    {
        $contactFiles = $this->contact_files ?? [];

        foreach ($contactFiles as $file) {
            if ($file['id'] === $fileId) {
                return $file;
            }
        }

        return null;
    }
    
    /**
     * Campaign recipients relationship
     */
    public function campaignRecipients()
    {
        return $this->hasMany(CampagneContact::class, 'campagne_id');
    }
}