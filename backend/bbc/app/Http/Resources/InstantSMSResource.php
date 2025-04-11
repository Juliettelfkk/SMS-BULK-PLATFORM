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

            // Determine recipient type based on groups and contacts
            'recipient_type' => $this->when(
                $this->groups->count() > 0,
                'groups',
                'contacts'
            ),

            // Include contact IDs
            'contact_ids' => $this->contacts->pluck('id')->toArray(),

            // Include contacts if they are loaded
            'contacts' => $this->whenLoaded('contacts', function () {
                return $this->contacts->map(function ($contact) {
                    return [
                        'id' => $contact->id,
                        'full_name' => $contact->full_name,
                        'phone_number' => $contact->phone_number,
                        'email' => $contact->email,
                    ];
                });
            }),

            // Include group IDs and groups if they are loaded
            'group_ids' => $this->groups->pluck('id')->toArray(),
            'groups' => $this->whenLoaded('groups', function () {
    return $this->groups->map(function ($group) {
        return [
            'id' => $group->id,
            'name' => $group->name,
            'description' => $group->description,
            'contacts' => $group->contacts->map(function ($contact) {
                return [
                    'id' => $contact->id,
                    'full_name' => $contact->full_name,
                    'phone_number' => $contact->phone_number,
                    'email' => $contact->email,
                ];
            }),
        ];
    });
}),

        ];
    }
}
