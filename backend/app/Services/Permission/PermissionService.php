<?php

namespace App\Services\Permission;

use App\Models\Permission;

class PermissionService
{
    protected $permission;

    public function __construct(Permission $permission)
    {
        $this->permission = $permission;
    }

    /**
     * Get all permissions with their roles
     */
    public function getAllPermissions()
    {
        return $this->permission->with('roles')->get();
    }

    /**
     * Create new permission
     */
    public function createPermission(array $data): Permission
    {
        return $this->permission->create([
            'name' => $data['name'],
            'description' => $data['description'] ?? null
        ]);
    }

    /**
     * Update permission
     */
    public function updatePermission(Permission $permission, array $data): Permission
    {
        $permission->update([
            'name' => $data['name'] ?? $permission->name,
            'description' => $data['description'] ?? $permission->description
        ]);

        return $permission->fresh();
    }

    /**
     * Delete permission
     */
    public function deletePermission(Permission $permission): bool
    {
        // Check if permission is being used by any roles
        if ($permission->roles()->exists()) {
            throw new \Exception('Cannot delete permission that is assigned to roles');
        }

        return $permission->delete();
    }

    /**
     * Get permission by ID
     */
    public function getPermissionById(int $id): ?Permission
    {
        return $this->permission->with('roles')->find($id);
    }
}