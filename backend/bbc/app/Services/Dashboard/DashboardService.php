<?php

namespace App\Services\Dashboard;

use App\Models\User;
use App\Models\Role;
use App\Models\Contact;
use App\Models\Template;
use App\Models\Campagne;
use App\Models\ContactGroup;
use App\Models\Blacklist;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use App\Services\Contact\BlacklistService;

class DashboardService
{
    protected $blacklistService;
    
    public function __construct(BlacklistService $blacklistService)
    {
        $this->blacklistService = $blacklistService;
    }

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
                
            // Add blacklist stats
            $stats['blacklistedContacts'] = $this->getBlacklistStats();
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
                
            // Add campaign-specific blacklist stats
            $stats['campaignBlacklists'] = $this->getCampaignBlacklistStats();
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
     * Get blacklist statistics
     */
    private function getBlacklistStats(): array
    {
        // Get unique phone numbers in blacklist
        $totalBlacklisted = DB::table('blacklists')
            ->select('phone_number')
            ->distinct()
            ->count();
            
        // Get count of global blacklists (block_all_campaigns = true)
        $globalBlacklisted = Blacklist::where('block_all_campaigns', true)->count();
        
        // Get count of blacklists added this month
        $blacklistedThisMonth = Blacklist::whereMonth('created_at', Carbon::now()->month)
            ->whereYear('created_at', Carbon::now()->year)
            ->select('phone_number')
            ->distinct()
            ->count();
            
        return [
            'totalBlacklisted' => $totalBlacklisted,
            'globalBlacklisted' => $globalBlacklisted,
            'campaignSpecificBlacklisted' => $totalBlacklisted - $globalBlacklisted,
            'blacklistedThisMonth' => $blacklistedThisMonth
        ];
    }
    
    /**
     * Get campaign-specific blacklist statistics
     */
    private function getCampaignBlacklistStats(): array
    {
        // Get top 5 campaigns with the most blacklisted contacts
        $topCampaigns = DB::table('blacklists')
            ->join('campagnes', 'blacklists.campaign_id', '=', 'campagnes.id')
            ->where('blacklists.block_all_campaigns', false)
            ->select(
                'campagnes.id',
                'campagnes.name',
                DB::raw('count(blacklists.id) as blacklisted_count')
            )
            ->groupBy('campagnes.id', 'campagnes.name')
            ->orderBy('blacklisted_count', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'name' => $item->name,
                    'blacklistedCount' => $item->blacklisted_count
                ];
            })
            ->toArray();
            
        // Also include global blacklist count in each campaign's total
        $globalBlacklistCount = Blacklist::where('block_all_campaigns', true)->count();
        
        foreach ($topCampaigns as &$campaign) {
            // Total includes campaign-specific + global blacklists
            $campaign['totalBlacklistedCount'] = $campaign['blacklistedCount'] + $globalBlacklistCount;
        }
        
        return $topCampaigns;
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
    
    /**
     * Get recent blacklisted contacts
     */
    public function getRecentBlacklistedContacts($limit = 10): array
    {
        $query = Blacklist::with('campaign')
            ->orderBy('created_at', 'desc')
            ->limit($limit);
            
        // Get unique phone numbers only (prioritizing global blacklists)
        $blacklists = $query->get()
            ->groupBy('phone_number')
            ->map(function ($group) {
                // If any entry blocks all campaigns, return that one
                $blockAllItem = $group->firstWhere('block_all_campaigns', true);
                if ($blockAllItem) {
                    return $blockAllItem;
                }
                
                // Otherwise get the first entry
                return $group->first();
            })
            ->values()
            ->take($limit);
            
        return $blacklists->map(function ($blacklist) {
            return [
                'id' => $blacklist->id,
                'phone_number' => $blacklist->phone_number,
                'reason' => $blacklist->reason,
                'created_at' => $blacklist->created_at->format('Y-m-d H:i:s'),
                'block_all_campaigns' => $blacklist->block_all_campaigns,
                'campaign' => $blacklist->campaign ? [
                    'id' => $blacklist->campaign->id,
                    'name' => $blacklist->campaign->name
                ] : null
            ];
        })->toArray();
    }
    
    /**
     * Get detailed blacklist information for the dashboard
     */
    public function getBlacklistDashboardData($perPage = 10, $search = null): array
    {
        // Get all blacklists with pagination (using BlacklistService)
        $blacklists = $this->blacklistService->getAllBlacklists($perPage, $search);
        
        // Get overall blacklist stats
        $stats = $this->getBlacklistStats();
        
        // Get campaign-specific blacklist stats
        $campaignStats = $this->getCampaignBlacklistStats();
        
        return [
            'blacklists' => $blacklists,
            'stats' => $stats,
            'campaignStats' => $campaignStats,
            'recentBlacklists' => $this->getRecentBlacklistedContacts(5)
        ];
    }
}