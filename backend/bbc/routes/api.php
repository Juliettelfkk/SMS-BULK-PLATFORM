<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\Auth\AuthenticationController;
use App\Http\Controllers\Api\Auth\PasswordResetController;
use App\Http\Controllers\Api\BlacklistController;
use App\Http\Controllers\Api\CampagneController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\ContactGroupController;
use App\Http\Controllers\Api\Dashboard\DashboardController;
use App\Http\Controllers\Api\InstantSMSController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\PermissionController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\SMSController;
use App\Http\Controllers\Api\TemplateController;
use App\Http\Controllers\Api\TypeController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/



// Public routes
Route::post('/login', [AuthenticationController::class, 'login']);
Route::post('/forgot-password', [PasswordResetController::class, 'sendResetLink']);
Route::post('/reset-password', [PasswordResetController::class, 'reset']);


// Message report routes (existing)
Route::get('/analytics/generate-message-report', [AnalyticsController::class, 'generateMessageReport']);
Route::post('/analytics/export-message-report/{format}', [AnalyticsController::class, 'exportMessageReport'])
    ->where('format', 'csv|xlsx|pdf');

// Campaign report routes
Route::get('/analytics/generate-campaign-report', [AnalyticsController::class, 'generateCampaignReport']);
Route::post('/analytics/export-campaign-report/{format}', [AnalyticsController::class, 'exportCampaignReport'])
    ->where('format', 'csv|xlsx|pdf');

// Contact report routes
Route::get('/analytics/generate-contact-report', [AnalyticsController::class, 'generateContactReport']);
Route::post('/analytics/export-contact-report/{format}', [AnalyticsController::class, 'exportContactReport'])
    ->where('format', 'csv|xlsx|pdf');

// Dashboard stats
Route::get('/analytics/dashboard-stats', [AnalyticsController::class, 'getDashboardStats']);

// Specific analytics routes
Route::get('/analytics/campaign-stats', [AnalyticsController::class, 'getCampaignStats']);
Route::get('/analytics/contact-stats', [AnalyticsController::class, 'getContactStats']);
Route::get('/analytics/template-stats', [AnalyticsController::class, 'getTemplateStats']);
Route::get('/analytics/role-stats', [AnalyticsController::class, 'getRoleStats']);
Route::get('/analytics/campaign-type-performance', [AnalyticsController::class, 'getCampaignTypePerformance']);
Route::get('/analytics/template-performance', [AnalyticsController::class, 'getTemplatePerformance']);

// Time-based analytics
Route::get('/analytics/contact-growth', [AnalyticsController::class, 'getContactGrowth']);
Route::get('/analytics/user-activity', [AnalyticsController::class, 'getUserActivity']);
Route::get('/analytics/campaign-performance', [AnalyticsController::class, 'getCampaignPerformance']);
Route::get('/analytics/delivery-by-time', [AnalyticsController::class, 'getDeliveryByTime']);
Route::get('/analytics/delivery-by-day', [AnalyticsController::class, 'getDeliveryByDay']);
Route::get('/analytics/monthly-activity', [AnalyticsController::class, 'getMonthlyActivity']);

// Detailed analytics
Route::get('/analytics/detailed-campaign/{campaignId}', [AnalyticsController::class, 'getDetailedCampaignAnalytics']);
Route::get('/analytics/performance-dashboard', [AnalyticsController::class, 'getPerformanceDashboard']);    


Route::prefix('analytics')->group(function () {
    // Dashboard statistics
    Route::get('/dashboard-stats', [AnalyticsController::class, 'getDashboardStats']);

    // Entity statistics
    Route::get('/campaign-stats', [AnalyticsController::class, 'getCampaignStats']);
    Route::get('/contact-stats', [AnalyticsController::class, 'getContactStats']);
    Route::get('/template-stats', [AnalyticsController::class, 'getTemplateStats']);
    Route::get('/role-stats', [AnalyticsController::class, 'getRoleStats']);

    // Chart data
    Route::get('/campaign-performance', [AnalyticsController::class, 'getCampaignPerformance']);
    Route::get('/delivery-by-time', [AnalyticsController::class, 'getDeliveryByTime']);
    Route::get('/delivery-by-day', [AnalyticsController::class, 'getDeliveryByDay']);
    Route::get('/monthly-activity', [AnalyticsController::class, 'getMonthlyActivity']);
    Route::get('/user-activity', [AnalyticsController::class, 'getUserActivity']);
    Route::get('/contact-growth', [AnalyticsController::class, 'getContactGrowth']);
    Route::get('/campaign-type-performance', [AnalyticsController::class, 'getCampaignTypePerformance']);
    Route::get('/template-performance', [AnalyticsController::class, 'getTemplatePerformance']);
    Route::get('/campaign/{campaignId}/detailed', [AnalyticsController::class, 'getDetailedCampaignAnalytics']);
    Route::get('/performance-dashboard', [AnalyticsController::class, 'getPerformanceDashboard']);

    // Report generation routes
    Route::get('/reports/campaign', [AnalyticsController::class, 'generateCampaignReport']);
    Route::get('/reports/contact', [AnalyticsController::class, 'generateContactReport']);
    
    // Export routes
    Route::get('/export/campaign/{format?}', [AnalyticsController::class, 'exportCampaignReport'])
        ->where('format', 'csv|xlsx|pdf');
    Route::get('/export/contact/{format?}', [AnalyticsController::class, 'exportContactReport'])
        ->where('format', 'csv|xlsx|pdf');
    Route::get('/export/message-delivery/{format?}', [AnalyticsController::class, 'exportMessageDeliveryReport'])
        ->where('format', 'csv|xlsx|pdf');
    Route::get('/export/template-performance/{format?}', [AnalyticsController::class, 'exportTemplatePerformanceReport'])
        ->where('format', 'csv|xlsx|pdf');
    Route::get('/export/user-activity/{format?}', [AnalyticsController::class, 'exportUserActivityReport'])
        ->where('format', 'csv|xlsx|pdf');
    Route::get('/export/contact-growth/{format?}', [AnalyticsController::class, 'exportContactGrowthReport'])
        ->where('format', 'csv|xlsx|pdf');

    // Support for POST requests for exports (with filters)
    Route::post('/export/campaign/{format?}', [AnalyticsController::class, 'exportCampaignReport']);
    Route::post('/export/contact/{format?}', [AnalyticsController::class, 'exportContactReport']);
    Route::post('/export/message-delivery/{format?}', [AnalyticsController::class, 'exportMessageDeliveryReport']);
    Route::post('/export/template-performance/{format?}', [AnalyticsController::class, 'exportTemplatePerformanceReport']);
    Route::post('/export/user-activity/{format?}', [AnalyticsController::class, 'exportUserActivityReport']);
    Route::post('/export/contact-growth/{format?}', [AnalyticsController::class, 'exportContactGrowthReport']);
});



// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Authentication
    Route::post('/logout', [AuthenticationController::class, 'logout']);
    Route::get('/profile', [AuthenticationController::class, 'profile']);

    // Dashboard
    Route::prefix('dashboard')->middleware('permission:view_dashboard')->group(function () {
        Route::get('/stats', [DashboardController::class, 'getStats']);
        Route::get('/users-by-role', [DashboardController::class, 'getUsersByRole']);
        Route::get('/recent-activities', [DashboardController::class, 'getRecentActivities']);
    });

    // User Management
    Route::prefix('users')->group(function () {
        Route::get('/', [UserController::class, 'index'])->middleware('permission:view_users');
        Route::post('/', [UserController::class, 'store'])->middleware('permission:create_users');
        Route::get('/{user}', [UserController::class, 'show'])->middleware('permission:view_users');
        Route::put('/{user}', [UserController::class, 'update'])->middleware('permission:edit_users');
        Route::delete('/{user}', [UserController::class, 'destroy'])->middleware('permission:delete_users');
    });

    // Role Management
    Route::prefix('roles')->group(function () {
        Route::get('/', [RoleController::class, 'index'])->middleware('permission:view_roles');
        Route::post('/', [RoleController::class, 'store'])->middleware('permission:create_roles');
        Route::get('/{role}', [RoleController::class, 'show'])->middleware('permission:view_roles');
        Route::put('/{role}', [RoleController::class, 'update'])->middleware('permission:edit_roles');
        Route::delete('/{role}', [RoleController::class, 'destroy'])->middleware('permission:delete_roles');

        // Role Permissions
        Route::post('/{role}/permissions/add', [RoleController::class, 'addPermissions'])
            ->middleware('permission:manage_roles');
        Route::post('/{role}/permissions/remove', [RoleController::class, 'removePermissions'])
            ->middleware('permission:manage_roles');
    });

    // Permission Management
    Route::apiResource('permissions', PermissionController::class)
        ->middleware('permission:manage_roles');

    // Contact Management
    Route::prefix('contacts')->group(function () {
        Route::get('/', [ContactController::class, 'index'])->middleware('permission:view_contacts');
        Route::post('/', [ContactController::class, 'store'])->middleware('permission:create_contacts');
        Route::get('/{contact}', [ContactController::class, 'show'])->middleware('permission:view_contacts');
        Route::put('/{contact}', [ContactController::class, 'update'])->middleware('permission:edit_contacts');
        Route::delete('/{contact}', [ContactController::class, 'destroy'])->middleware('permission:delete_contacts');

        // Contact Import/Export
        Route::post('/import', [ContactController::class, 'import'])->middleware('permission:import_contacts');
    });

    // File Management - Keep "contact/files" format as shown in error
    Route::post('contact/upload', [ContactController::class, 'upload'])->middleware('permission:import_contacts');
    Route::get('contact/files', [ContactController::class, 'files'])->middleware('permission:view_contacts');
    Route::get('contact/files/{id}', [ContactController::class, 'getFile'])->middleware('permission:view_contacts');
    Route::get('contact/download/{id}', [ContactController::class, 'download'])->middleware('permission:export_contacts');
    Route::get('contact/files/{id}/contacts', [ContactController::class, 'contactsFromFile'])->middleware('permission:view_contacts');

    // Contact Groups
    Route::prefix('contact-groups')->group(function () {
        Route::get('/', [ContactGroupController::class, 'index'])->middleware('permission:view_contacts');
        Route::post('/', [ContactGroupController::class, 'store'])->middleware('permission:manage_contact_groups');
        Route::get('/{group}', [ContactGroupController::class, 'show'])->middleware('permission:view_contacts');
        Route::put('/{group}', [ContactGroupController::class, 'update'])->middleware('permission:manage_contact_groups');
        Route::delete('/{group}', [ContactGroupController::class, 'destroy'])->middleware('permission:manage_contact_groups');

        Route::post('/{group}/contacts/add', [ContactGroupController::class, 'addContacts'])
            ->middleware('permission:manage_contact_groups');
        Route::post('/{group}/contacts/remove', [ContactGroupController::class, 'removeContacts'])
            ->middleware('permission:manage_contact_groups');
    });

    // Inside the protected routes section under blacklists group
    Route::prefix('blacklists')->group(function () {
        Route::get('/', [BlacklistController::class, 'index'])->middleware('permission:view_contacts');
        Route::post('/', [BlacklistController::class, 'store'])->middleware('permission:manage_blacklists');
        Route::get('/{id}', [BlacklistController::class, 'show'])->middleware('permission:view_contacts');
        Route::put('/{id}', [BlacklistController::class, 'update'])->middleware('permission:manage_blacklists');
        Route::delete('/{id}', [BlacklistController::class, 'destroy'])->middleware('permission:manage_blacklists');

        // New endpoints for campaign-specific blacklists
        Route::get('/campaign/{campaignId}', [BlacklistController::class, 'getByCampaign'])
            ->middleware('permission:view_contacts');
        Route::get('/campaign/{campaignId}/count', [BlacklistController::class, 'getCountByCampaign'])
            ->middleware('permission:view_contacts');
    });

    // Campaign Management
    Route::prefix('campagnes')->group(function () {
        Route::get('/', [CampagneController::class, 'index'])->middleware('permission:view_campaigns');
        Route::post('/', [CampagneController::class, 'store'])->middleware('permission:create_campaigns');
        Route::get('/{campagne}', [CampagneController::class, 'show'])->middleware('permission:view_campaigns');
        Route::put('/{campagne}', [CampagneController::class, 'update'])->middleware('permission:edit_campaigns');
        Route::delete('/{campagne}', [CampagneController::class, 'destroy'])->middleware('permission:delete_campaigns');
        Route::post('/{campagne}/send', [CampagneController::class, 'send'])->middleware('permission:create_campaigns');

        // Campaign Recipients and Stats
        Route::get('/{campagne}/stats', [CampagneController::class, 'stats'])->middleware('permission:view_campaigns');
        Route::get('/{campagne}/recipients', [CampagneController::class, 'recipients'])->middleware('permission:view_campaigns');

        // Campaign Contacts Management
        Route::post('/{campagne}/contacts', [CampagneController::class, 'addContacts'])
            ->middleware('permission:edit_campaigns');
        Route::post('/{campagne}/contact-groups', [CampagneController::class, 'addContactGroups'])
            ->middleware('permission:edit_campaigns');
        Route::post('/{campagne}/upload-contacts', [CampagneController::class, 'uploadContacts'])
            ->middleware('permission:edit_campaigns');
        Route::post('/{campagne}/add-contact', [CampagneController::class, 'addContact'])
            ->middleware('permission:edit_campaigns');

        // Campaign Files Management
        Route::get('/{campagne}/files', [CampagneController::class, 'getContactFiles'])
            ->middleware('permission:view_campaigns');
        Route::get('/{campagne}/files/{fileId}/download', [CampagneController::class, 'downloadContactFile'])
            ->middleware('permission:view_campaigns')
            ->name('api.campagnes.download-file');
        Route::delete('/{campagne}/files/{fileId}', [CampagneController::class, 'deleteContactFile'])
            ->middleware('permission:edit_campaigns');
    });

    // Template Management
    Route::prefix('templates')->group(function () {
        Route::get('/', [TemplateController::class, 'index'])->middleware('permission:view_templates');
        Route::post('/', [TemplateController::class, 'store'])->middleware('permission:create_templates');
        Route::get('/{template}', [TemplateController::class, 'show'])->middleware('permission:view_templates');
        Route::put('/{template}', [TemplateController::class, 'update'])->middleware('permission:edit_templates');
        Route::delete('/{template}', [TemplateController::class, 'destroy'])->middleware('permission:delete_templates');

        Route::get('/variables/standard', [TemplateController::class, 'getStandardVariables'])
            ->middleware('permission:view_templates');
    });

    // Type Management
    Route::apiResource('types', TypeController::class)
        ->middleware('permission:manage_types');


    // Basic SMS Routes
    Route::prefix('sms')->group(function() {
        Route::post('/send', [SMSController::class, 'send'])
            ->middleware('permission:send_instant_sms');
        Route::get('/status/{messageId}', [SMSController::class, 'checkStatus'])
            ->middleware('permission:send_instant_sms');
    });


    // Instant SMS Routes
    Route::prefix('instant-sms')->group(function() {
        Route::get('/', [InstantSMSController::class, 'index'])
            ->middleware('permission:view_instant_sms');
        Route::post('/', [InstantSMSController::class, 'send'])
            ->middleware('permission:send_instant_sms');
        Route::get('/{instantSMS}', [InstantSMSController::class, 'show'])
            ->middleware('permission:view_instant_sms');
        Route::delete('/{instantSMS}', [InstantSMSController::class, 'destroy'])
            ->middleware('permission:send_instant_sms');
        Route::post('/{instantSMS}/update-status', [InstantSMSController::class, 'updateStatus'])
            ->middleware('permission:send_instant_sms');
    });


    // Activity Logs
    Route::apiResource('activity-logs', ActivityLogController::class)
        ->middleware('permission:view_history')
        ->only(['index', 'show']);
});
