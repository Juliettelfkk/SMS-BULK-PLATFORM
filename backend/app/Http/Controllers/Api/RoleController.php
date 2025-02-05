<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaginationResource;
use App\Services\Role\PermissionService;
use App\Services\Role\RoleService;
use App\Models\Role;
use App\Models\Permission;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use App\Exports\BaseExport;
use App\Traits\QueryFilterTrait;

class RoleController extends Controller
{
    use ApiResponse, QueryFilterTrait;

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
        $query = Role::withCount('users')->with('permissions');
        
        // Apply search and filters using the trait
        $searchTerm = $request->filled('search') ? $request->input('search') : null;
        $filters = $request->input('filters', []);
        $format = $request->input('format', null); // Get format (csv or xlsx)

        // If a format is requested, export the data
        if ($format && in_array($format, ['csv', 'xlsx'])) {
            // Call the export method from BaseExport
            return (new BaseExport())->export(Role::class, $format);
        }
        
        // Convert filters array to expected format if needed
        $formattedFilters = is_array($filters) ? array_values($filters) : [];
        
        // Use the trait's method for search/filters
        $this->applyRoleSearchOrFilters($query, $searchTerm, $formattedFilters);
        
        // Pagination
        $roles = $query->paginate(
            $request->input('per_page', 10),
            ['*'],
            'page',
            $request->input('page', 1)
        );

        // Get all permissions
        $permissions = Permission::all()->map(function ($permission) {
            return [
                'id' => $permission->id,
                'name' => $permission->name,
                'description' => $permission->description,
            ];
        });

        // Format roles for the response
        $formattedRoles = $roles->map(function ($role) {
            return [
                'id' => $role->id,
                'name' => $role->name,
                'description' => $role->description,
                'created_at' => $role->created_at,
                'updated_at' => $role->updated_at,
                'users_count' => $role->users_count,
                'permissions' => $role->permissions->map(function ($permission) {
                    return [
                        'id' => $permission->id,
                        'name' => $permission->name,
                        'description' => $permission->description,
                        'created_at' => $permission->created_at,
                        'updated_at' => $permission->updated_at,
                        'pivot' => [
                            'role_id' => $permission->pivot->role_id,
                            'permission_id' => $permission->pivot->permission_id
                        ]
                    ];
                })
            ];
        });

        // Use the updated PaginationResource
        return new PaginationResource([
            'data' => $formattedRoles,
            'permissions' => $permissions,
            'pagination' => [
                'total' => $roles->total(),
                'per_page' => $roles->perPage(),
                'current_page' => $roles->currentPage(),
                'last_page' => $roles->lastPage()
            ]
        ]);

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