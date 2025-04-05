<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class InstantSMSResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'message' => $this->message,
            'status' => $this->status,
            'total_recipients' => $this->total_recipients,
            'completed_recipients' => $this->completed_recipients,
            'failed_recipients' => $this->failed_recipients,
            'user_id' => $this->user_id,
            'created_by' => $this->user->name,
            'sent_at' => $this->sent_at ? $this->sent_at->toISOString() : null,
        ];
    }
}
