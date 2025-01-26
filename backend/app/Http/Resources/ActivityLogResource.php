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
        //ensures that the response format is consistent
        return [
            'id' => $this->id ,
            'user_name' => $this->user->name,
            'user_email' => $this->user->email,
            'role_name' => $this->role->name,
            'action' => $this->action,
            'entity' => class_basename($this->entity),
            'changes' => $this->changes,
            'performed_at' => $this->performed_at->toDateTimeString(),

        ];
    }
}
