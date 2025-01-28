<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use App\Services\Auth\AuthActivityLogger;

class AuthenticationService
{
    /**
     * Attempt to login user and generate token
     *
     * @param array $credentials
     * @return \Illuminate\Http\JsonResponse
     * @throws ValidationException
     */
    public function login(array $credentials)
    {
        try {
            // Get user first to avoid duplicate queries
            $user = User::where('email', $credentials['email'])
                ->with('role.permissions')
                ->first();

            if (!$user || !Auth::attempt($credentials)) {
                // Log failed attempt if user exists
                if ($user) {
                    AuthActivityLogger::logLoginAttempt($user, false, __('auth.failed'));
                }
                
                throw ValidationException::withMessages([
                    'email' => [__('auth.failed')]
                ]);
            }

            // Log successful login
            AuthActivityLogger::logLoginAttempt($user, true);
            
            // Extract abilities once
            $abilities = $user->role->permissions->pluck('name')->toArray();
            
            return response()->json([
                'message' => __('auth.login_success'),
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
            ], 200, [], JSON_UNESCAPED_UNICODE);
            
        } catch (ValidationException $e) {
            throw new ValidationException(
                $e->validator,
                response()->json([
                    'message' => __('auth.failed'),
                    'errors' => $e->errors(),
                ], 422, [], JSON_UNESCAPED_UNICODE)
            );
        }
    }

    /**
     * Logout user by revoking current token
     *
     * @return bool
     */
    public function logout()
    {
        if (auth()->check()) {
            $user = auth()->user();
            AuthActivityLogger::logAuthEvent($user, 'logout');
            $user->currentAccessToken()->delete();
            return true;
        }
        return false;
    }

    /**
     * Get authenticated user profile
     *
     * @return array
     */
    public function profile()
    {
        $user = auth()->user()->load('role.permissions');
        AuthActivityLogger::logAuthEvent($user, 'profile_accessed');
        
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