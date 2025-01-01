<?php

use App\Http\Controllers\Api\Auth\PasswordResetController;
use App\Http\Controllers\TestActivityController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('test-activity')->group(function () {
    Route::get('/create-user', [TestActivityController::class, 'createUser']);
    Route::get('/update-user/{user}', [TestActivityController::class, 'updateUser']);
    Route::get('/delete-user/{user}', [TestActivityController::class, 'deleteUser']);
    Route::get('/view-logs', [TestActivityController::class, 'viewLogs']);
});

