<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Support\Facades\Validator;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Contact extends Model
{
    use HasFactory, Auditable;

    protected $fillable = [
        'full_name',
        'email',
        'phone_number',
        'address',
        'contact_file_id',

        'additional_data'
    ];

    protected $casts = [
        'additional_data' => 'array',

    ];
    /**
     * Get the campaigns associated with the contact.
     */
    public function campaigns()
    {
        return $this->belongsToMany(Campagne::class, 'campagne_contacts', 'contact_id', 'campagne_id');
    }
    public static function boot()
    {
        parent::boot();
        static::saving(function ($contact) {
            $validator = Validator::make(['phone_number' => $contact->phone_number], [
                'phone_number' => [
                    'required',
                    'string',
                    'size:12',
                    'regex:/^213[57]\d{8}$/',
                    'unique:contacts,phone_number' . ($contact->exists ? ',' . $contact->id : ''),
                ],
            ]);
            if ($validator->fails()) {
                throw new \Illuminate\Validation\ValidationException($validator);
            }
        });
    }


    public function groups()
    {
        return $this->belongsToMany(ContactGroup::class, 'contact_group_members', 'contact_id', 'group_id');
    }

    public function campagnes()
    {
        return $this->belongsToMany(Campagne::class, 'campagne_contacts')
            ->withPivot('status', 'sent_at')
            ->withTimestamps();
    }

    public function blacklists()
    {
        return $this->hasMany(Blacklist::class);
    }


     public function InstantSMS()
    {
        return $this->belongsToMany(InstantSMS::class, 'instant_sms_contacts')
            ->withTimestamps();
        }



    public function contactFile()
    {
        return $this->belongsTo(ContactFile::class);
    }

    public function isBlacklisted($campagneId = null)
    {
        return $this->blacklists()
            ->where(function ($query) use ($campagneId) {
                $query->where('block_all_campaigns', true)
                    ->orWhere('campagne_id', $campagneId);
            })
            ->exists();
    }
}
