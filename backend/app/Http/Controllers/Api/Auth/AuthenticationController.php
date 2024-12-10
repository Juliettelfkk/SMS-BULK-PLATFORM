<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Services\Auth\AuthenticationService;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;

class AuthenticationController extends Controller
{
    use ApiResponse;
    
    protected $authService;

    public function __construct(AuthenticationService $authService)
    {
        $this->authService = $authService;
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $response = $this->authService->login($validated);

        return response()->json($response);
    }

    public function logout(): JsonResponse
    {
        $this->authService->logout();
        
        return response()->json([
            'message' => 'Successfully logged out'
        ]);
    }

    public function profile(): JsonResponse
    {
        $profile = $this->authService->profile();
        
        return response()->json($profile);
    }
}