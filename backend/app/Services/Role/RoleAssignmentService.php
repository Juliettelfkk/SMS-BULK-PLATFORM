<?php

namespace App\Services\Role;

use App\Models\User;
use App\Models\Role;
use Illuminate\Support\Facades\DB;

class RoleAssignmentService
{
    /**
     * Assign role to user
     */
    public function assignRole(User $user, Role $role): User
    {
        $user->role()->associate($role);
        $user->save();
        
        return $user->load('role.permissions');
    }

    /**
     * Remove role from user
     */
    public function removeRole(User $user): User
    {
        $user->role()->dissociate();
        $user->save();
        
        return $user->load('role');
    }

    /**
     * Bulk assign role to users
     */
    public function bulkAssignRole(array $userIds, Role $role): bool
    {
        try {
            DB::beginTransaction();

            User::whereIn('id', $userIds)->update(['role_id' => $role->id]);

            DB::commit();
            return true;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Get users by role
     */
    public function getUsersByRole(Role $role)
    {
        return $role->users()->with('role')->paginate(10);
    }
}