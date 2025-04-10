<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class InstantSmsContact extends Pivot
{
    use HasFactory;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'instant_sms_contacts';

    /**
     * Indicates if the IDs are auto-incrementing.
     *
     * @var bool
     */
    public $incrementing = false;

    /**
     * The primary key for the model.
     *
     * @var array
     */
    protected $primaryKey = null;

    /**
     * Indicates if the model should be timestamped.
     *
     * @var bool
     */
    public $timestamps = true;

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'instant_sms_id',
        'contact_id',
        'campaign_id',
        'message_id',
        'status',
        'error_message',
    ];

    /**
     * Get the instant SMS that owns this record.
     */
    public function instantSms()
    {
        return $this->belongsTo(InstantSMS::class, 'instant_sms_id');
    }

    /**
     * Get the contact that owns this record.
     */
    public function contact()
    {
        return $this->belongsTo(Contact::class, 'contact_id');
    }

    /**
     * Get the campaign associated with this record, if any.
     */
    public function campaign()
    {
        // Assuming you have a Campaign model
        if (class_exists('App\\Models\\Campaign')) {
            return $this->belongsTo('App\\Models\\Campaign', 'campaign_id');
        } elseif (class_exists('App\\Models\\Campagne')) {
            return $this->belongsTo('App\\Models\\Campagne', 'campaign_id');
        }
        return null;
    }
}