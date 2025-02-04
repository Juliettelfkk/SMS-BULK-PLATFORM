<?php

namespace App\Services\Auth;

use App\Models\ActivityLog;
use Carbon\Carbon;

class AuthActivityLogger
{
    public static function logLoginAttempt($user, bool $successful, string $reason = null)
    {
        $data = [
            'action' => $successful ? 'login_successful' : 'login_failed',
            'entity_type' => 'App\Models\User',
            'performed_at' => Carbon::now(),
            'changes' => [
                'ip_address' => request()->ip(),
                'user_agent' => request()->userAgent(),
                'reason' => $reason
            ]
        ];

        // Only add user-related data if user exists
        if ($user) {
            $data['user_id'] = $user->id;
            $data['role_id'] = $user->role_id;
            $data['entity_id'] = $user->id;
        }

        ActivityLog::create($data);
    }

    public static function logPasswordReset($user, string $action)
    {
        $data = [
            'action' => $action,
            'entity_type' => 'App\Models\User',
            'performed_at' => Carbon::now(),
            'changes' => [
                'ip_address' => request()->ip(),
                'user_agent' => request()->userAgent()
            ]
        ];

        if ($user) {
            $data['user_id'] = $user->id;
            $data['role_id'] = $user->role_id;
            $data['entity_id'] = $user->id;
        }

        ActivityLog::create($data);
    }

    public static function logAuthEvent($user, string $action, array $additionalData = [])
    {
        $data = [
            'action' => $action,
            'entity_type' => 'App\Models\User',
            'performed_at' => Carbon::now(),
            'changes' => array_merge([
                'ip_address' => request()->ip(),
                'user_agent' => request()->userAgent()
            ], $additionalData)
        ];

        if ($user) {
            $data['user_id'] = $user->id;
            $data['role_id'] = $user->role_id;
            $data['entity_id'] = $user->id;
        }

        ActivityLog::create($data);
    }
}
