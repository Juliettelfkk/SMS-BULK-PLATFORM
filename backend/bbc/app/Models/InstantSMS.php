<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InstantSMS extends Model
{
    use HasFactory;
    // use HasFactory, Auditable;

    protected $table = 'instant_sms'; //to avoid the naming conflict

    protected $fillable = [
            'message',
            'status',
            'total_recipients',
            'completed_recipients',
            'failed_recipients',
            'user_id',
            'sent_at',
        ];
    protected $casts = [
        'sent_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function groups()
    {
        return $this->belongsToMany(ContactGroup::class, 'instant_sms_groups', 'instant_sms_id', 'group_id')
        ->withTimestamps()
            ;
    }

    public function contacts()
    {
        return $this->belongsToMany(Contact::class, 'instant_sms_contacts', 'instant_sms_id', 'contact_id')
        ->withTimestamps()
            ;
    }
}
