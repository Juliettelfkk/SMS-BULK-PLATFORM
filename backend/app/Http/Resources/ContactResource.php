<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class ContactResource extends JsonResource
{
    public function toArray($request)
    {
        $data = [
            'id' => $this->id,
            'full_name' => $this->full_name,
            'email' => $this->email,
            'phone_number' => $this->phone_number,
            'address' => $this->address,
            'contact_file_id' => $this->contact_file_id,
            'groups' => $this->whenLoaded('groups', function () {
                return $this->groups->map(function ($group) {
                    return [
                        'id' => $group->id,
                        'name' => $group->name
                    ];
                });
            }),
            'created_at' => $this->created_at->toDateTimeString(),
            'updated_at' => $this->updated_at->toDateTimeString(),
        ];
        
        // Include contact file information if loaded
        if ($this->relationLoaded('contactFile') && $this->contactFile) {
            $data['file'] = [
                'id' => $this->contactFile->id,
                'name' => $this->contactFile->name,
                'original_filename' => $this->contactFile->original_filename,
            ];
        }
        
        // Include all additional fields if they exist
        if (!empty($this->additional_data)) {
            $data['additional_data'] = $this->additional_data;
        }
        
        return $data;
    }
}