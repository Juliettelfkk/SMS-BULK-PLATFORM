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
        'contact_files',
        'created_by'
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
        'contact_files' => 'array',
    ];


    // public function isActive(): bool
    // {
    //     return $this->status === 'active';
    // }

    // public function sendInstantMessage($message){
    //     if(!$this->isActive()){
    //         throw new \Exception('Cannot send instant messages for inactive campaigns');
    //     }

    //     // Implementation for sending instant messages
    // }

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

    public function ContactGroups(){
        return $this->belongToMany(ContactGroup::class , 'contact_group_members' , 'campagne_id' , 'contact_group_id')
        ->withTimestamps();
    }


    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }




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


    public function contactFiles()
    {
        return $this->belongsToMany(ContactFile::class, 'campagne_contact_file')
            ->withTimestamps();
    }
}
