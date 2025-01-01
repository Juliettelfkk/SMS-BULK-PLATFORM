<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\Auth\AuthenticationController;
use App\Http\Controllers\Api\Auth\PasswordResetController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\PermissionController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Dashboard\DashboardController;

// Public routes
Route::post('/login', [AuthenticationController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthenticationController::class, 'logout']);
    Route::get('/profile', [AuthenticationController::class, 'profile']);
    //route for fetching users and roles
    Route::get('/roles', [RoleController::class, 'index']);




    // Dashboard Routes
    Route::prefix('dashboard')->group(function () {
        Route::get('/stats', [DashboardController::class, 'getStats']);
        Route::get('/users-by-role', [DashboardController::class, 'getUsersByRole']);
        Route::get('/recent-activities', [DashboardController::class, 'getRecentActivities']);
    });


    // User management routes
    Route::middleware('permission:manage_users')->group(function () {
        Route::apiResource('users', UserController::class);
    });

    // Role management routes
    Route::middleware('permission:manage_roles')->group(function () {
        Route::apiResource('roles', RoleController::class);

        // Role permissions management
        Route::post('roles/{role}/permissions/add', [RoleController::class, 'addPermissions']);
        Route::post('roles/{role}/permissions/remove', [RoleController::class, 'removePermissions']);
        Route::apiResource('permissions', PermissionController::class);
    });
});


Route::post('/forgot-password', [PasswordResetController::class, 'sendResetLink']);
Route::post('/reset-password', [PasswordResetController::class, 'reset']);


Route::get('/users', [UserController::class, 'index']); 
Route::get('activity-logs', [ActivityLogController::class, 'index']);
