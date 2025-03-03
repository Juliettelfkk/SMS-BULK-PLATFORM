<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class CampaignRecipientResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array
     */
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'campagne_id' => $this->campagne_id,
            'status' => $this->status,
            'scheduled_at' => $this->scheduled_at ? $this->scheduled_at->format('Y-m-d H:i:s') : null,
            'sent_at' => $this->sent_at ? $this->sent_at->format('Y-m-d H:i:s') : null,
            'delivery_status' => $this->delivery_status,
            'error' => $this->error,
            'batch_id' => $this->batch_id,
            'created_at' => $this->created_at->format('Y-m-d H:i:s'),
            'updated_at' => $this->updated_at->format('Y-m-d H:i:s'),
            'contact' => $this->whenLoaded('contact', function () {
                return [
                    'id' => $this->contact->id,
                    'full_name' => $this->contact->full_name,
                    'email' => $this->contact->email,
                    'phone_number' => $this->contact->phone_number,
                ];
            }),
            'delivery_logs' => $this->whenLoaded('deliveryLogs', function () {
                return $this->deliveryLogs->map(function ($log) {
                    return [
                        'id' => $log->id,
                        'status' => $log->status,
                        'provider' => $log->provider,
                        'provider_message_id' => $log->provider_message_id,
                        'provider_status' => $log->provider_status,
                        'error_code' => $log->error_code,
                        'error_message' => $log->error_message,
                        'created_at' => $log->created_at->format('Y-m-d H:i:s'),
                    ];
                });
            }),
        ];
    }
}