<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Blacklist extends Model
{
    use HasFactory;
    protected $fillable = [
        'phone_number',
        'contact_id',
        'campaign_id',
        'reason',
        'block_all_campaigns'
    ];

    protected $casts = [
        'block_all_campaigns' => 'boolean',
    ];


    //protected $appends = ['all_campaign_ids', 'all_campaigns'];

    // These are virtual properties that are NOT stored in the database
    protected $hidden = ['temporary_campaign_ids', 'temporary_campaigns'];

    // Temporary storage for the data
    private $temporary_campaign_ids = [];
    private $temporary_campaigns = [];

    // Campaign relationship
    public function campaign()
    {
        return $this->belongsTo(Campagne::class);
    }

    public function contact(){
        return $this->belongsTo(Contact::class);
    }

    // Accessor for all_campaign_ids
    protected function allCampaignIds(): Attribute
    {
        return Attribute::make(
            get: function () {
                return $this->temporary_campaign_ids;
            },
            set: function ($value) {
                $this->temporary_campaign_ids = $value;
            }
        );
    }

    // Accessor for all_campaigns
    protected function allCampaigns(): Attribute
    {
        return Attribute::make(
            get: function () {
                return $this->temporary_campaigns;
            },
            set: function ($value) {
                $this->temporary_campaigns = $value;
            }
        );
    }
}
