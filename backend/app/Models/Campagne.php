<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Campagne extends Model
{
    use HasFactory;
    
    protected $fillable = [
        'name',
        'description',
        'template_id',
        'type_id',
        'status',
        'scheduled_at',
        'schedule_type',
        'cron_expression',
        'contact_files', // Added this field to fillable
        'created_by'
    ];
    
    protected $casts = [
        'scheduled_at' => 'datetime',
        'contact_files' => 'array', // Added array casting for JSON column
    ];
    
    /**
     * Get the template associated with this campaign
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function template()
    {
        return $this->belongsTo(Template::class);
    }
    
    /**
     * Get the type associated with this campaign
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function type()
    {
        return $this->belongsTo(Type::class, 'type_id');
    }

    /**
     * Get the contacts associated with this campaign
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsToMany
     */
    public function contacts()
    {
        return $this->belongsToMany(Contact::class, 'campaign_contact');
    }
    
    /**
     * Get the user who created this campaign
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    
    /**
     * Get the campaign recipients for this campaign
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function campaignRecipients()
    {
        return $this->hasMany(CampaignRecipient::class, 'campaign_id');
    }
    
    /**
     * Add a contact file to this campaign
     *
     * @param array $fileData
     * @return void
     */
    public function addContactFile(array $fileData)
    {
        $contactFiles = $this->contact_files ?? [];
        
        // Generate a unique ID for this file
        $fileData['id'] = count($contactFiles) + 1;
        $fileData['created_at'] = now()->toISOString();
        
        $contactFiles[] = $fileData;
        
        $this->contact_files = $contactFiles;
        $this->save();
    }
    
    /**
     * Remove a contact file from this campaign
     *
     * @param int $fileId
     * @return bool
     */
    public function removeContactFile(int $fileId)
    {
        $contactFiles = $this->contact_files ?? [];
        
        // Find the file with the matching ID
        $filtered = array_filter($contactFiles, function($file) use ($fileId) {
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
     * @param int $fileId
     * @return array|null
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
     * Get the contact files associated with this campaign
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsToMany
     */
    public function contactFiles()
    {
        return $this->belongsToMany(ContactFile::class, 'campagne_contact_file')
            ->withTimestamps();
    }
}