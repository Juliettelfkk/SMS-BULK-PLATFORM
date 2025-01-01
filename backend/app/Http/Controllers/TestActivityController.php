<?php 
namespace App\Http\Controllers;

use App\Models\User;
use App\Models\ActivityLog;

class TestActivityController extends Controller
{
    public function createUser()
    {
        $user = User::create([
            'name' => 'Test User',
            'email' => 'test' . time() . '@example.com',
            'password' => 'password',
            'role_id' => 1
        ]);

        return response()->json([
            'message' => 'User created',
            'activity' => ActivityLog::latest()->first()
        ]);
    }

    public function updateUser(User $user)
    {
        $user->update([
            'name' => 'Updated Name ' . time()
        ]);

        return response()->json([
            'message' => 'User updated',
            'activity' => ActivityLog::latest()->first()
        ]);
    }

    public function deleteUser(User $user)
    {
        $user->delete();

        return response()->json([
            'message' => 'User deleted',
            'activity' => ActivityLog::latest()->first()
        ]);
    }

    public function viewLogs() 
    {
        return ActivityLog::with(['user', 'role'])
            ->latest()
            ->take(10)
            ->get()
            ->map(function ($log) {
                // Modify the log object to include only the necessary fields
                return [
                    'id' => $log->id,
                    'action' => $log->action,
                    'user_name' => $log->user->name, // Only user name
                    'role_name' => $log->role->name, // Only role name
                    'entity' => $log->entity,
                    'entity_id' => $log->entity_id,
                    'changes' => $log->changes,
                    'performed_at' => $log->performed_at,
                ];
            });
    }
    
}