<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\Auth\AuthenticationController;
use App\Http\Controllers\Api\Auth\PasswordResetController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\PermissionController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Dashboard\DashboardController;
use App\Http\Controllers\Api\TemplateController;

// Public routes
Route::post('/login', [AuthenticationController::class, 'login']);
Route::post('/forgot-password', [PasswordResetController::class, 'sendResetLink']);
Route::post('/reset-password', [PasswordResetController::class, 'reset']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthenticationController::class, 'logout']);
    Route::get('/profile', [AuthenticationController::class, 'profile']);
    //route for fetching users and roles
    Route::get('/roles', [RoleController::class, 'index']);
    Route::get('/users', [UserController::class, 'index']);



    Route::apiResource('templates', TemplateController::class);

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

    // Manage activities routes
    Route::middleware('permission:manage_users')->group(function () {
        // Route::apiResource('activity-logs', ActivityLogController::class);
    });

    // Templates management routes
    Route::middleware('permission:manage_users')->group(function () {
        Route::apiResource('templates', TemplateController::class);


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

Route::get('templates/variables/standard', [TemplateController::class, 'getStandardVariables']);

Route::apiResource('activity-logs', ActivityLogController::class);






