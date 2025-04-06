<?php

namespace App\Services\Dashboard;

use App\Models\User;
use App\Models\Role;
use App\Models\Contact;
use App\Models\Template;
use App\Models\Campagne;
use App\Models\ContactGroup;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardService
{
    /**
     * Get dashboard statistics based on user permissions
     */
    public function getStats(): array
    {
        // Get the authenticated user and their permissions
        $user = Auth::user();
        $permissions = $user->role ? $user->role->permissions->pluck('name')->toArray() : [];
        
        // Base stats that everyone with dashboard access will see
        $stats = [
            'userRole' => $user->role ? $user->role->name : '',
        ];
        
        // Admin stats - user and role information
        if (in_array('view_users', $permissions) || in_array('manage_users', $permissions)) {
            $stats['totalUsers'] = User::count();
            $stats['totalRoles'] = Role::count();
            $stats['usersByRole'] = $this->getUsersByRole();
        }
        
        // Contact Manager stats
        if (in_array('view_contacts', $permissions) || in_array('manage_contacts', $permissions)) {
            $stats['totalContacts'] = Contact::count();
            $stats['totalContactGroups'] = ContactGroup::count();
            $stats['contactsThisMonth'] = Contact::whereMonth('created_at', Carbon::now()->month)
                ->whereYear('created_at', Carbon::now()->year)
                ->count();
        }
        
        // Template Manager stats
        if (in_array('view_templates', $permissions) || in_array('manage_templates', $permissions)) {
            $stats['totalTemplates'] = Template::count();
            $stats['templatesThisMonth'] = Template::whereMonth('created_at', Carbon::now()->month)
                ->whereYear('created_at', Carbon::now()->year)
                ->count();
        }
        
        // Campaign Manager stats
        if (in_array('view_campaigns', $permissions) || in_array('manage_campaigns', $permissions)) {
            $stats['totalCampaigns'] = Campagne::count();
            $stats['activeCampaigns'] = Campagne::where('status', 'active')->count();
            $stats['campaignsThisMonth'] = Campagne::whereMonth('created_at', Carbon::now()->month)
                ->whereYear('created_at', Carbon::now()->year)
                ->count();
        }
        
        return $stats;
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

    /**
     * Get recent activities
     */
    public function getRecentActivities(): array
    {
        $user = Auth::user();
        $permissions = $user->role ? $user->role->permissions->pluck('name')->toArray() : [];
        
        $query = DB::table('activity_logs')
            ->join('users', 'activity_logs.user_id', '=', 'users.id')
            ->select(
                'activity_logs.id',
                'activity_logs.action',
                'activity_logs.entity_type',
                'activity_logs.performed_at as created_at',
                'users.name as user_name',
                'users.email as user_email'
            )
            ->orderBy('activity_logs.performed_at', 'desc')
            ->limit(10);
        
        // If not admin, only show user's own activities
        if (!in_array('view_activity_logs', $permissions)) {
            $query->where('activity_logs.user_id', $user->id);
        }
        
        return $query->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'action' => $log->action,
                    'description' => $log->entity_type . ' ' . $log->action,
                    'created_at' => $log->created_at,
                    'user' => [
                        'name' => $log->user_name,
                        'email' => $log->user_email,
                    ]
                ];
            })
            ->toArray();
    }
}