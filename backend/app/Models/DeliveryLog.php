<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DeliveryLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'campaign_recipient_id',
        'status',
        'provider',
        'provider_message_id',
        'provider_status',
        'error_code',
        'error_message',
        'metadata'
    ];

    protected $casts = [
        'metadata' => 'array'
    ];

    public function campaignRecipient()
    {
        return $this->belongsTo(CampaignRecipient::class);
    }

    /**
     * Get the campaign through the recipient
     */
    public function campagne()
    {
        return $this->belongsTo(Campagne::class, 'campagne_id');
    }

    /**
     * Get the contact through the recipient
     */
    public function contact()
    {
        return $this->belongsTo(Contact::class, 'contact_id');
    }

    /**
     * Create a log entry for a message
     */
    public static function logDelivery($campaignRecipientId, $status, array $data = [])
    {
        return self::create([
            'campaign_recipient_id' => $campaignRecipientId,
            'status' => $status,
            'provider' => $data['provider'] ?? null,
            'provider_message_id' => $data['provider_message_id'] ?? null,
            'provider_status' => $data['provider_status'] ?? null,
            'error_code' => $data['error_code'] ?? null,
            'error_message' => $data['error_message'] ?? null,
            'metadata' => $data['metadata'] ?? null
        ]);
    }
}