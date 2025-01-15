<?php

namespace App\Services\User;

use App\Traits\QueryFilterTrait;
use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

class UserService
{
    use QueryFilterTrait;

    protected $user;

    public function __construct(User $user)
    {
        $this->user = $user;
    }

    /**
     * Get all users with their roles
     */
    public function getAllUsers($searchTerm = null, $perPage = 10, $filters = []): LengthAwarePaginator
    {
        $query = $this->user->with('role');
        
        // Convert filters array to expected format if needed
        $formattedFilters = is_array($filters) ? array_values($filters) : [];
        
        // Apply search and filters
        $this->applySearchOrFilters($query, $searchTerm, $formattedFilters);
        
        return $query->paginate($perPage);
    }
    /**
     * Create a new user
     */
    public function createUser(array $userData): User
    {
        $userData['password'] = $userData['password'];
        return $this->user->create($userData);
    }

    /**
     * Update user
     */
    public function updateUser(User $user, array $userData): User
    {
        if (isset($userData['password'])) {
            $userData['password'] = $userData['password'];
        }

        $user->update($userData);
        return $user->fresh();
    }

    /**
     * Delete user
     */
    public function deleteUser(User $user): bool
    {
        return $user->delete();
    }

    /**
     * Get user by ID
     */
    public function getUserById(int $id): ?User
    {
        return $this->user->with('role')->find($id);
    }
}
