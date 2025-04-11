<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Permission\PermissionService;
use App\Models\Permission;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;

class PermissionController extends Controller
{
    use ApiResponse;
    
    protected $permissionService;

    public function __construct(PermissionService $permissionService)
    {
        $this->permissionService = $permissionService;
    }

    /**
     * Get all permissions
     */
    public function index(): JsonResponse
    {
        $permissions = $this->permissionService->getAllPermissions();
        return response()->json(['permissions' => $permissions]);
    }

    /**
     * Create new permission
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:permissions',
            'description' => 'nullable|string'
        ]);

        $permission = $this->permissionService->createPermission($validated);
        
        return response()->json([
            'message' => 'Permission created successfully',
            'permission' => $permission
        ], 201);
    }

    /**
     * Get specific permission
     */
    public function show(Permission $permission): JsonResponse
    {
        return response()->json([
            'permission' => $permission->load('roles')
        ]);
    }

    /**
     * Update permission
     */
    public function update(Request $request, Permission $permission): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255|unique:permissions,name,' . $permission->id,
            'description' => 'nullable|string'
        ]);

        try {
            $permission = $this->permissionService->updatePermission($permission, $validated);

            return response()->json([
                'message' => 'Permission updated successfully',
                'permission' => $permission
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error updating permission: ' . $e->getMessage()
            ], 422);
        }
    }

    /**
     * Delete permission
     */
    public function destroy(Permission $permission): JsonResponse
    {
        try {
            $this->permissionService->deletePermission($permission);

            return response()->json([
                'message' => 'Permission deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage()
            ], 422);
        }
    }
}