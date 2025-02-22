<?php
namespace App\Http\Resources;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\Role;

class ActivityLogResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array|\Illuminate\Contracts\Support\Arrayable|\JsonSerializable
     */
    public function toArray($request)
    {
        $changes = $this->changes;

        // Add role names to changes if role_id is modified
        if (isset($changes['old']['role_id']) || isset($changes['new']['role_id'])) {
            if (isset($changes['old']['role_id'])) {
                $oldRole = Role::find($changes['old']['role_id']);
                $changes['old']['role_name'] = $oldRole ? $oldRole->name : null;
            }

            if (isset($changes['new']['role_id'])) {
                $newRole = Role::find($changes['new']['role_id']);
                $changes['new']['role_name'] = $newRole ? $newRole->name : null;
            }
        }

        return [
            'id' => $this->id,
            'user_name' => $this->user ? $this->user->name : null,
            'user_email' => $this->user ? $this->user->email : null,
            'role_name' => $this->role ? $this->role->name : null,
            'action' => $this->action,
            'entity_type' => class_basename($this->entity_type),
            'entity' => $this->entity ? [
                'id' => $this->entity->id,
                'name' => $this->entity->name,
                'email' => $this->entity->email,
                'role_name' => $this->entity->role ? $this->entity->role->name : null
            ] : null,
            'changes' => $changes,
            'performed_at' => $this->performed_at->toDateTimeString(),
        ];
    }
}
