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
        'sent_at',
        'schedule_type',
        'cron_expression',
        'contact_files',
        'created_by',
        'last_executed_at' // Add this new field
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
        'sent_at' => 'datetime',
        'last_executed_at' => 'datetime', // Add this new field
        'contact_files' => 'array',
    ];

    /**
     * The accessors to append to the model's array form.
     *
     * @var array
     */
    protected $appends = ['preview_content'];

    /**
     * Get whether this campaign is scheduled
     *
     * @return bool
     */
    public function getIsScheduledAttribute()
    {
        return $this->status === 'active' && 
               (($this->schedule_type === 'date' && $this->scheduled_at) || 
                ($this->schedule_type === 'cron' && $this->cron_expression));
    }

    /**
     * Get formatted next execution time based on cron expression
     *
     * @return string|null
     */
    public function getNextExecutionAttribute()
    {
        if ($this->schedule_type !== 'cron' || empty($this->cron_expression)) {
            return null;
        }

        try {
            $cron = new \Cron\CronExpression($this->cron_expression);
            return $cron->getNextRunDate()->format('Y-m-d H:i:s');
        } catch (\Exception $e) {
            return null;
        }
    }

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
     * Campaign recipients relationship
     */
    public function campaignRecipients()
    {
        return $this->hasMany(CampagneContact::class, 'campagne_id');
    }

    /**
     * Add a contact file to the campaign
     * 
     * @param array $fileData File data to store
     * @return int File ID
     */
    public function addContactFile(array $fileData)
    {
        // Get current files, handle both array and JSON string
        $contactFiles = $this->contact_files;
        if (is_string($contactFiles)) {
            $contactFiles = json_decode($contactFiles, true) ?? [];
        }
        
        if (!is_array($contactFiles)) {
            $contactFiles = [];
        }

        // Generate a unique ID for this file
        $fileData['id'] = count($contactFiles) > 0 ? max(array_column($contactFiles, 'id')) + 1 : 1;
        $fileData['created_at'] = now()->toISOString();

        $contactFiles[] = $fileData;

        // Update the model attribute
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
        // Get current files, handle both array and JSON string
        $contactFiles = $this->contact_files;
        if (is_string($contactFiles)) {
            $contactFiles = json_decode($contactFiles, true) ?? [];
        }
        
        if (!is_array($contactFiles)) {
            return false;
        }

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
        // Get current files, handle both array and JSON string
        $contactFiles = $this->contact_files;
        if (is_string($contactFiles)) {
            $contactFiles = json_decode($contactFiles, true) ?? [];
        }
        
        if (!is_array($contactFiles)) {
            return null;
        }

        foreach ($contactFiles as $file) {
            if ($file['id'] === $fileId) {
                return $file;
            }
        }

        return null;
    }
}