<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\URL;

class CampagneResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array
     */
    public function toArray($request)
    {
        // Format contact files without including the actual blob content
        $formattedFiles = [];
        if (!empty($this->contact_files)) {
            foreach ($this->contact_files as $file) {
                // Remove the content blob from the response
                $fileData = array_diff_key($file, ['content' => '']);
                
                // Add download URL
                $fileData['download_url'] = URL::route('api.campagnes.download-file', [
                    'campagne' => $this->id,
                    'fileId' => $file['id']
                ]);
                
                $formattedFiles[] = $fileData;
            }
        }

        return [
            'id' => $this->id,
            'name' => $this->name,
            'content' => $this->content,
            'template_id' => $this->template_id,
            'type_id' => $this->type_id,
            'status' => $this->status,
            'scheduled_at' => $this->scheduled_at,
            'schedule_type' => $this->schedule_type,
            'cron_expression' => $this->cron_expression,
            'preview_content' => $this->preview_content,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            
            // Template relationship
            'template' => $this->whenLoaded('template', function() {
                return [
                    'id' => $this->template->id,
                    'name' => $this->template->name,
                    'type' => $this->template->type,
                    'language' => $this->template->language,
                    'content' => $this->template->content,
                ];
            }),
            
            // Type relationship
            'type' => $this->whenLoaded('type', function() {
                return [
                    'id' => $this->type->id,
                    'name' => $this->type->name,
                ];
            }),
            
            // Creator relationship
            'creator' => $this->whenLoaded('creator', function() {
                return [
                    'id' => $this->creator->id,
                    'name' => $this->creator->name,
                ];
            }),
            
            // Contact groups - just IDs and names
            'contact_groups' => $this->whenLoaded('ContactGroups', function() {
                return $this->ContactGroups->map(function($group) {
                    return [
                        'id' => $group->id,
                        'name' => $group->name,
                    ];
                });
            }),
            
            'contacts_count' => $this->whenLoaded('contacts', function() {
                // Start with explicitly attached contacts
                $count = $this->contacts->count();
                
                // Add contacts from all files
                if (!empty($this->contact_files)) {
                    foreach ($this->contact_files as $file) {
                        $count += $file['total_contacts'] ?? 0;
                    }
                }
                
                return $count;
            }, 0),
            
            // Optional: Include a sample of contacts (first 5)
            'contacts_sample' => $this->whenLoaded('contacts', function() {
                return $this->contacts->take(5)->map(function($contact) {
                    return [
                        'id' => $contact->id,
                        'full_name' => $contact->full_name,
                        'phone_number' => $contact->phone_number,
                    ];
                });
            }),
            
            // Replace the entire contact_files array with our formatted version
            'contact_files' => $formattedFiles,
        ];
    }
}