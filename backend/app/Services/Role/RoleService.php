<?php

namespace App\Services\Role;

use App\Models\Role;
use Illuminate\Support\Facades\DB;

class RoleService
{
    protected $role;

    public function __construct(Role $role)
    {
        $this->role = $role;
    }

    /**
     * Get all roles with their permissions and a list of all permissions in the database
     */
    public function getAllRolesWithPermissions()
    {
        // Fetch all roles with permissions and user count
        $roles = $this->role
            ->withCount('users')
            ->with('permissions')
            ->get()
            ->map(function ($role) {
                return [
                    'id' => $role->id,
                    'name' => $role->name,
                    'description' => $role->description,
                    'permissions' => $role->permissions->map(function ($permission) {
                        return [
                            'id' => $permission->id,
                            'name' => $permission->name,
                            'description' => $permission->description,
                        ];
                    }),
                    'users_count' => $role->users_count,
                    'created_at' => $role->created_at,
                    'updated_at' => $role->updated_at,
                ];
            });

        // Fetch all permissions in the database
        $permissions = \App\Models\Permission::all()->map(function ($permission) {
            return [
                'id' => $permission->id,
                'name' => $permission->name,
                'description' => $permission->description,
            ];
        });

        return [
            'roles' => $roles,
            'permissions' => $permissions,
        ];
    }


    /**
     * Get all roles with permissions
     */
    public function getAllRoles()
    {
        return $this->role
            ->withCount('users')
            ->with('permissions')
            ->get()
            ->map(function ($role) {
                return [
                    'id' => $role->id,
                    'name' => $role->name,
                    'description' => $role->description,
                    'permissions' => $role->permissions,
                    'users_count' => $role->users_count,
                    'created_at' => $role->created_at,
                    'updated_at' => $role->updated_at
                ];
            });
    }
    /**
     * Create new role with permissions
     */
    public function createRole(array $data): Role
    {
        try {
            DB::beginTransaction();

            // Create role
            $role = $this->role->create([
                'name' => $data['name'],
                'description' => $data['description'] ?? null
            ]);

            // Attach permissions if provided
            if (!empty($data['permissions'])) {
                $role->permissions()->attach($data['permissions']);
            }

            DB::commit();
            return $role->load('permissions');
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Update role and its permissions
     */
    public function updateRole(Role $role, array $data): Role
    {
        try {
            DB::beginTransaction();

            // Update role details
            $role->update([
                'name' => $data['name'] ?? $role->name,
                'description' => $data['description'] ?? $role->description
            ]);

            // Sync permissions if provided
            if (isset($data['permissions'])) {
                $role->permissions()->sync($data['permissions']);
            }

            DB::commit();
            return $role->fresh('permissions');
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Add permissions to role
     */
    public function addPermissions(Role $role, array $permissionIds): Role
    {
        $role->permissions()->attach($permissionIds);
        return $role->load('permissions');
    }

    /**
     * Remove permissions from role
     */
    public function removePermissions(Role $role, array $permissionIds): Role
    {
        $role->permissions()->detach($permissionIds);
        return $role->load('permissions');
    }

    /**
     * Delete role
     */
    public function deleteRole(Role $role): bool
    {
        if ($role->users()->exists()) {
            throw new \Exception('Cannot delete role with associated users');
        }

        return $role->delete();
    }
}