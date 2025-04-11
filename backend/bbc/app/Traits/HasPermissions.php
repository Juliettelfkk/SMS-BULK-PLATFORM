<?php

namespace App\Traits;

trait HasPermissions
{
    /**
     * Check if user has specific permission
     */
    public function hasPermission(string $permission): bool
    {
        return $this->role?->permissions->contains('name', $permission) ?? false;
    }

    /**
     * Check if user has any of the given permissions
     */
    public function hasAnyPermission(array $permissions): bool
    {
        return $this->role?->permissions->whereIn('name', $permissions)->isNotEmpty() ?? false;
    }

    /**
     * Check if user has all of the given permissions
     */
    public function hasAllPermissions(array $permissions): bool
    {
        $userPermissions = $this->role?->permissions->pluck('name')->toArray() ?? [];
        return empty(array_diff($permissions, $userPermissions));
    }
}