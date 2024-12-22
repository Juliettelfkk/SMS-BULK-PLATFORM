<?php

namespace App\Services\User;

use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

class UserService
{
    protected $user;

    public function __construct(User $user)
    {
        $this->user = $user;
    }

    /**
     * Get all users with their roles
     */
    

    public function getAllUsers($searchTerm = null, $perPage = 10 , $filter = []): LengthAwarePaginator
    {
        $query =  $this->user->with('role');

        // Search functionality
        if ($searchTerm) {
            $searchTerm = strtolower($searchTerm); // Convert search term to lowercase
            $query->where(function ($query) use ($searchTerm) {
                $query->whereRaw('LOWER(name) LIKE ?', ['%' . $searchTerm . '%'])
                    ->orWhereRaw('LOWER(email) LIKE ?', ['%' . $searchTerm . '%'])
                    ->orWhereHas('role', function ($query) use ($searchTerm) {
                        $query->whereRaw('LOWER(name) LIKE ?', ['%' . $searchTerm . '%']);
                    });
            });
        }

        // Pagination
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
