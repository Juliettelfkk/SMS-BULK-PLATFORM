<?php

namespace App\Services\Dashboard;

use App\Models\User;
use App\Models\Role;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardService
{
    /**
     * Get dashboard statistics
     */
    public function getStats(): array
    {
        $totalUsers = User::count();
        $totalRoles = Role::count();

        return [
            'totalUsers' => $totalUsers,
            'totalRoles' => $totalRoles,
            'usersByRole' => $this->getUsersByRole()
        ];
    }

    /**
     * Get users grouped by role
     */
    public function getUsersByRole(): array
    {
        return DB::table('users')
            ->join('roles', 'users.role_id', '=', 'roles.id')
            ->select(
                'roles.name as role',
                'roles.id as role_id',
                DB::raw('count(*) as count')
            )
            ->groupBy('roles.id', 'roles.name')
            ->orderBy('count', 'desc')
            ->get()
            ->map(function ($item) {
                return [
                    'role' => $item->role,
                    'roleId' => $item->role_id,
                    'count' => $item->count
                ];
            })
            ->toArray();
    }

}