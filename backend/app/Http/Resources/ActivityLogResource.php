<?php
namespace App\Http\Resources;
use Illuminate\Http\Resources\Json\JsonResource;

class ActivityLogResource extends JsonResource {
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array|\Illuminate\Contracts\Support\Arrayable|\JsonSerializable
     */
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'user_name' => $this->user ? $this->user->name : null,
            'user_email' => $this->user ? $this->user->email : null,
            'role_name' => $this->role ? $this->role->name : null,
            'action' => $this->action,
            'entity_type' => class_basename($this->entity_type),
            'changes' => $this->changes,
            'performed_at' => $this->performed_at->toDateTimeString(),
        ];
    }
}
