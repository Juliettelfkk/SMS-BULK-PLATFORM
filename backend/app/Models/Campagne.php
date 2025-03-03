<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Campagne extends Model
{
    use HasFactory, Auditable;

    protected $fillable = [
        'name',
        'description',
        'template_id',
        'status',
        'scheduled_at',
        'created_by',
        'type_id'
    ];

    protected $casts = [
        'scheduled_at' => 'datetime'
    ];

    // Campaign statuses
    const STATUS_DRAFT = 'draft';
    const STATUS_SCHEDULED = 'scheduled';
    const STATUS_PROCESSING = 'processing';
    const STATUS_SENDING = 'sending';
    const STATUS_COMPLETED = 'completed';
    const STATUS_PAUSED = 'paused';
    const STATUS_CANCELLED = 'cancelled';
    const STATUS_FAILED = 'failed';

    public function template()
    {
        return $this->belongsTo(Template::class);
    }

    /**
     * The contacts that belong to the campaign (legacy relationship)
     */
    public function contacts()
    {
        return $this->belongsToMany(Contact::class, 'campagne_contacts')
            ->withPivot('status', 'sent_at')
            ->withTimestamps();
    }

    /**
     * The campaign recipients (new relationship for scalability)
     */
    public function campaignRecipients()
    {
        return $this->hasMany(CampaignRecipient::class, 'campagne_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function type()
    {
        return $this->belongsTo(Type::class);
    }
    
    /**
     * Get all delivery logs associated with this campaign
     */
    public function deliveryLogs()
    {
        return $this->hasManyThrough(
            DeliveryLog::class,
            CampaignRecipient::class,
            'campagne_id',
            'campaign_recipient_id'
        );
    }
    
    /**
     * Check if campaign is in draft state
     */
    public function isDraft()
    {
        return $this->status === self::STATUS_DRAFT;
    }
    
    /**
     * Check if campaign can be modified
     */
    public function canBeModified()
    {
        return in_array($this->status, [
            self::STATUS_DRAFT,
            self::STATUS_SCHEDULED,
            self::STATUS_PAUSED
        ]);
    }
    
    /**
     * Check if campaign is active (sending or about to send)
     */
    public function isActive()
    {
        return in_array($this->status, [
            self::STATUS_SCHEDULED,
            self::STATUS_PROCESSING,
            self::STATUS_SENDING
        ]);
    }
    
    /**
     * Check if campaign is completed
     */
    public function isCompleted()
    {
        return $this->status === self::STATUS_COMPLETED;
    }
    
    /**
     * Update campaign status
     */
    public function updateStatus($status)
    {
        $this->status = $status;
        return $this->save();
    }
}