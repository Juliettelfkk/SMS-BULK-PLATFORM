<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthenticationService
{
    /**
     * Attempt to login user and generate token
     */
    public function login(array $credentials)
    {
        if (!Auth::attempt($credentials)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $user = User::where('email', $credentials['email'])->first();
        
        // Get permissions from user's role
        $abilities = $user->role->permissions->pluck('name')->toArray();
        
        return [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => [
                    'id' => $user->role->id,
                    'name' => $user->role->name,
                ],
                'permissions' => $abilities
            ],
            'token' => $user->createToken('auth-token', $abilities)->plainTextToken,
        ];
    }

    /**
     * Logout user by revoking current token
     */
    public function logout()
    {
        if (auth()->check()) {
            auth()->user()->currentAccessToken()->delete();
            return true;
        }
        return false;
    }

    /**
     * Get authenticated user profile
     */
    public function profile()
    {
        $user = auth()->user()->load('role.permissions');
        
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => [
                'id' => $user->role->id,
                'name' => $user->role->name,
            ],
            'permissions' => $user->role->permissions->pluck('name')
        ];
    }
}