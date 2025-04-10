<?php


namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CampagneContact extends Model
{
    use hasFactory;
    protected $table = 'campagne_contacts';
    
    protected $fillable = [
        'campagne_id',
        'contact_id',
        'status',
        'sent_at',
        'scheduled_at',
        'delivery_status',
        'error',
        'batch_id',
        'provider_message_id'
    ];
    
    protected $casts = [
        'sent_at' => 'datetime',
        'scheduled_at' => 'datetime'
    ];
    
    /**
     * Get the campaign that owns the recipient
     */
    public function campagne()
    {
        return $this->belongsTo(Campagne::class);
    }
    
    /**
     * Get the contact that owns the recipient
     */
    public function contact()
    {
        return $this->belongsTo(Contact::class);
    }
    
    /**
     * Get the delivery logs for this recipient
     */
    public function deliveryLogs()
    {
        return $this->hasMany(DeliveryLog::class, 'campagne_contacts_id');
    }
}