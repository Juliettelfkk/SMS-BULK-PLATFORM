<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\Auth\AuthenticationController;
use App\Http\Controllers\Api\Auth\PasswordResetController;
use App\Http\Controllers\Api\BlacklistController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\PermissionController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\ContactGroupController;
use App\Http\Controllers\Api\CampagneController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Dashboard\DashboardController;
use App\Http\Controllers\Api\TemplateController;
use App\Http\Controllers\Api\TypeController;
use App\Http\Controllers\Api\InstantSMSController;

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


    // Contact Groups
    Route::apiResource('contact-groups', ContactGroupController::class, [
        'parameters' => ['contact-groups' => 'group']
    ]);
    Route::post('contact-groups/{group}/contacts/add', [ContactGroupController::class, 'addContacts']);
    Route::post('contact-groups/{group}/contacts/remove', [ContactGroupController::class, 'removeContacts']);
    Route::middleware('permission:manage_contacts')->group(function () {
    });

        // New file-related routes
        Route::post('contact/upload', [ContactController::class, 'upload']);
        Route::get('contact/files', [ContactController::class, 'files']);
        Route::get('contact/files/{id}', [ContactController::class, 'getFile']);
        Route::get('contact/download/{id}', [ContactController::class, 'download']);
        Route::get('contact/files/{id}/contacts', [ContactController::class, 'contactsFromFile']);




    Route::get('/blacklists', [BlacklistController::class, 'index']);
    Route::get('/blacklists/{id}', [BlacklistController::class, 'show']);
    Route::post('/blacklists', [BlacklistController::class, 'store']);
    Route::put('/blacklists/{id}', [BlacklistController::class, 'update']);
    Route::delete('/blacklists/{id}', [BlacklistController::class, 'destroy']);
    Route::middleware('permission:manage_contacts')->group(function () {
    });

    // Contacts
    Route::apiResource('contacts', ContactController::class);
    Route::post('contacts/import', [ContactController::class, 'import']);
    Route::middleware('permission:manage_contacts')->group(function () {
    });






// Campaign routes
Route::apiResource('campagnes', CampagneController::class);
Route::get('campagnes/{campagne}/stats', [CampagneController::class, 'stats']);
Route::get('campagnes/{campagne}/recipients', [CampagneController::class, 'recipients']);
Route::post('campagnes/{campagne}/contacts', [CampagneController::class, 'addContacts']);
Route::post('campagnes/{campagne}/contact-groups', [CampagneController::class, 'addContactGroups']);
Route::post('campagnes/{campagne}/upload-contacts', [CampagneController::class, 'uploadContacts']);
Route::post('campagnes/{campagne}/add-contact', [CampagneController::class, 'addContact']);

// Campaign files routes
Route::get('campagnes/{campagne}/files', [CampagneController::class, 'getContactFiles']);
Route::get('campagnes/{campagne}/files/{fileId}/download', [CampagneController::class, 'downloadContactFile'])
    ->name('api.campagnes.download-file');
Route::delete('campagnes/{campagne}/files/{fileId}', [CampagneController::class, 'deleteContactFile']);


    Route::apiResource('templates', TemplateController::class);

    Route::apiResource('instant-sms', InstantSMSController::class)->parameters([
        'instant-sms' => 'instantSMS'
    ]);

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
        Route::apiResource('activity-logs', ActivityLogController::class);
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

    Route::get('templates/variables/standard', [TemplateController::class, 'getStandardVariables']);






    Route::apiResource('types', TypeController::class);

});




