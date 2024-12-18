<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaginationResource;
use App\Services\Role\RoleService;
use App\Models\Role;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    use ApiResponse;

    protected $roleService;

    public function __construct(RoleService $roleService)
    {
        $this->roleService = $roleService;
    }

    /**
     * Get all roles
     */
    public function index(Request $request)
    {
        try {
            $roles = Role::withCount('users')  
                        ->with('permissions'); 
            
            // Search functionality 
            if ($request->has('search')) {
                $searchTerm = $request->input('search');  

                $roles->where(function ($query) use ($searchTerm) {
                    $query->whereRaw('LOWER(name) LIKE ?', ['%' . strtolower($searchTerm) . '%'])
                    ->orWhereRaw('LOWER(description) LIKE ?', ['%' . strtolower($searchTerm) . '%'])
                    ->orWhereHas('permissions', function ($query) use ($searchTerm) {
                    $query->whereRaw('LOWER(permissions.name) LIKE ?', ['%' . strtolower($searchTerm) . '%']);
            }) ;
                });

             

            }

            // Pagination 
            $roles = $roles->paginate(
                $request->input('per_page', 10),  
                ['*'],                           
                'page',                           
                $request->input('page', 1)        
            );

            return new PaginationResource($roles);

        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
  


    /**
     * Create new role
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:roles',
            'description' => 'nullable|string',
            'permissions' => 'array',
            'permissions.*' => 'exists:permissions,id'
        ]);

        try {
            $role = $this->roleService->createRole($validated);
            return $this->successResponse($role, 'Role created successfully', 201);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Get specific role
     */
    public function show(Role $role)
    {
        return $this->successResponse($role->load('permissions'));
    }

    /**
     * Update role
     */
    public function update(Request $request, Role $role)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255|unique:roles,name,' . $role->id,
            'description' => 'nullable|string',
            'permissions' => 'array',
            'permissions.*' => 'exists:permissions,id'
        ]);

        try {
            $role = $this->roleService->updateRole($role, $validated);
            return $this->successResponse($role, 'Role updated successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Add permissions to role
     */
    public function addPermissions(Request $request, Role $role)
    {
        $validated = $request->validate([
            'permissions' => 'required|array',
            'permissions.*' => 'exists:permissions,id'
        ]);

        try {
            $role = $this->roleService->addPermissions($role, $validated['permissions']);
            return $this->successResponse($role, 'Permissions added successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Remove permissions from role
     */
    public function removePermissions(Request $request, Role $role)
    {
        $validated = $request->validate([
            'permissions' => 'required|array',
            'permissions.*' => 'exists:permissions,id'
        ]);

        try {
            $role = $this->roleService->removePermissions($role, $validated['permissions']);
            return $this->successResponse($role, 'Permissions removed successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Delete role
     */
    public function destroy(Role $role)
    {
        try {
            $this->roleService->deleteRole($role);
            return $this->successResponse(null, 'Role deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }
}