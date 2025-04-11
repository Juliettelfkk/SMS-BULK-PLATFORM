<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class TemplateResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array|\Illuminate\Contracts\Support\Arrayable|\JsonSerializable
     */
    public function toArray($request)
    {
        //ensures that the response format is consistent
        return [
            'id' => $this->id,
            'name' => $this->name,
            'content' => $this->content,
            'type' => $this->type,
            'variables' => $this->variables,
            'language' => $this->language,
            'character_count' => $this->character_count ,
            'created_by' => $this->user->name,
            'created_email' => $this->user->email,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at ,

        ];
    }
}
