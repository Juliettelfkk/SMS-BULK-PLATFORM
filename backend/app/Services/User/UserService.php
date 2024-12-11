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
    public function getAllUsers($perPage = 10): LengthAwarePaginator
    {
        return $this->user->with('role')
        ->paginate(
            $perPage,
            ['*'],
            'page',
            request()->input('page', 1)
        );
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