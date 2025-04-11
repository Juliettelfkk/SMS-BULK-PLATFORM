<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Role\RoleAssignmentService;
use App\Models\User;
use App\Models\Role;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class RoleAssignmentController extends Controller
{
    use ApiResponse;

    protected $roleAssignmentService;

    public function __construct(RoleAssignmentService $roleAssignmentService)
    {
        $this->roleAssignmentService = $roleAssignmentService;
    }

    /**
     * Assign role to user
     */
    public function assignRole(Request $request, User $user)
    {
        $validated = $request->validate([
            'role_id' => 'required|exists:roles,id'
        ]);

        try {
            $role = Role::findOrFail($validated['role_id']);
            $user = $this->roleAssignmentService->assignRole($user, $role);
            
            return $this->successResponse(
                $user, 
                'Role assigned successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Remove role from user
     */
    public function removeRole(User $user)
    {
        try {
            $user = $this->roleAssignmentService->removeRole($user);
            
            return $this->successResponse(
                $user, 
                'Role removed successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Bulk assign role to users
     */
    public function bulkAssign(Request $request, Role $role)
    {
        $validated = $request->validate([
            'user_ids' => 'required|array',
            'user_ids.*' => 'exists:users,id'
        ]);

        try {
            $this->roleAssignmentService->bulkAssignRole($validated['user_ids'], $role);
            
            return $this->successResponse(
                null, 
                'Role assigned to users successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Get users by role
     */
    public function getUsersByRole(Role $role)
    {
        try {
            $users = $this->roleAssignmentService->getUsersByRole($role);
            
            return $this->paginationResponse(
                $users, 
                'Users retrieved successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }
}