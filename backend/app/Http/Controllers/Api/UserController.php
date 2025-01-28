<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaginationResource;
use App\Services\User\UserService;
use App\Services\ExportService; // Add this line to import the ExportService
use App\Models\User;
use App\Models\Role;
use App\Exports\BaseExport; // Import the UsersExport class
use Illuminate\Http\Request;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;

class UserController extends Controller
{
    use ApiResponse;

    protected $userService;
    protected $exportService; // Add this line for ExportService

    public function __construct(UserService $userService, ExportService $exportService)
    {
        $this->userService = $userService;
        $this->exportService = $exportService; // Inject ExportService
    }

    /**
     * Get all users with roles
     */
    public function index(Request $request)
    {
        try {
            $searchTerm = $request->input('search', null);
            $perPage = $request->input('per_page', 10);
            $filters = $request->input('filters', []); // Add this line to get filters

            // Check if export is requested
            $export = $request->input('export', null);
            if ($export) {
                // Call the export method if export is requested
                return $this->exportService->exportData('xlsx', BaseExport::class);
            }

            // Fetch users via the UserService with filters
            $users = $this->userService->getAllUsers($searchTerm, $perPage, $filters); // Add filters parameter

            // Rest of your code remains the same...
            $formattedUsers = $users->items();
            $formattedUsers = collect($formattedUsers)->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at,
                    'role' => $user->role ? [
                        'id' => $user->role->id,
                        'name' => $user->role->name,
                        'description' => $user->role->description,
                    ] : null,
                ];
            });

            $roles = Role::all()->map(function ($role) {
                return [
                    'id' => $role->id,
                    'name' => $role->name,
                    'description' => $role->description,
                    'created_at' => $role->created_at,
                    'updated_at' => $role->updated_at,
                ];
            });

            return new PaginationResource([
                'data' => $formattedUsers,
                'roles' => $roles,
                'pagination' => [
                    'total' => $users->total(),
                    'per_page' => $users->perPage(),
                    'current_page' => $users->currentPage(),
                    'last_page' => $users->lastPage()
                ]
            ]);

        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Create new user
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users',
            'password' => 'required|min:6',
            'role_id' => 'required|exists:roles,id'
        ]);

        $user = $this->userService->createUser($validated);

        return response()->json([
            'message' => 'User created successfully',
            'user' => $user->load('role')
        ], 201);
    }

    /**
     * Get specific user
     */
    public function show(User $user): JsonResponse
    {
        return response()->json([
            'user' => $user->load('role')
        ]);
    }

    /**
     * Update user
     */
    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $user->id,
            'password' => 'sometimes|min:6',
            'role_id' => 'sometimes|exists:roles,id'
        ]);

        $user = $this->userService->updateUser($user, $validated);

        return response()->json([
            'message' => 'User updated successfully',
            'user' => $user->load('role')
        ]);
    }

    /**
     * Delete user
     */
    public function destroy(User $user): JsonResponse
    {
        $this->userService->deleteUser($user);

        return response()->json([
            'message' => 'User deleted successfully'
        ]);
    }
}
