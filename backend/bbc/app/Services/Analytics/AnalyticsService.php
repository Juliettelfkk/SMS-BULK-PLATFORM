<?php

namespace App\Services\Analytics;

use App\Models\Campagne;
use App\Models\Contact;
use App\Models\ContactGroup;
use App\Models\Template;
use App\Models\Type;
use App\Models\Role;
use App\Models\Blacklist;
use App\Models\InstantSMS;
use App\Models\CampagneContact;
use App\Exports\PDFExportService;
use App\Exports\BaseExport;
use App\Models\User;
use App\Models\ActivityLog;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Writer\Csv;
use Illuminate\Support\Facades\View;
use Illuminate\Support\Facades\Storage;

class AnalyticsService
{
    protected $pdfExportService;
    protected $baseExport;


    public function __construct(PDFExportService $pdfExportService, BaseExport $baseExport)
    {
        $this->pdfExportService = $pdfExportService;
        $this->baseExport = $baseExport;
    }

    /**
     * Get dashboard statistics
     */
    public function getDashboardStats(): array
    {
        // Get user counts by role
        $usersByRole = DB::table('users')
            ->join('roles', 'users.role_id', '=', 'roles.id')
            ->select('roles.name as role', 'roles.id as role_id', DB::raw('count(*) as count'))
            ->groupBy('roles.id', 'roles.name')
            ->get()
            ->map(function ($item) {
                return [
                    'role' => $item->role,
                    'roleId' => $item->role_id,
                    'count' => $item->count
                ];
            })
            ->toArray();
        
        // Get recent activities
        $recentActivities = ActivityLog::with('user')
            ->orderBy('performed_at', 'desc')
            ->take(10)
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'action' => $log->action,
                    'entity_type' => class_basename($log->entity_type),
                    'performed_at' => $log->performed_at,
                    'user' => $log->user ? [
                        'name' => $log->user->name,
                        'email' => $log->user->email
                    ] : null
                ];
            })
            ->toArray();

        // Count delivered messages from both campaigns and instant messages
        $deliveredMessages = CampagneContact::where('status', 'sent')->count() + 
                             InstantSMS::where('status', 'sent')->count();
            
        return [
            'usersByRole' => $usersByRole,
            'recentActivities' => $recentActivities,
            'totalCampaigns' => Campagne::count(),
            'totalContacts' => Contact::count(),
            'totalUsers' => User::count(),
            'totalTemplates' => Template::count(),
            'activeCampaigns' => Campagne::where('status', 'active')->count(),
            'pendingSMS' => CampagneContact::where('status', 'pending')->count(),
            'blacklistedContacts' => Blacklist::where('block_all_campaigns', true)->count(),
            'deliveredMessages' => $deliveredMessages,
        ];
    }

    /**
     * Get campaign statistics
     */
    public function getCampaignStats(): array
    {
        // Count delivered messages from both campaigns and instant messages
        $sentCampaignMessages = CampagneContact::where('status', 'sent')->count();
        $sentInstantMessages = InstantSMS::where('status', 'sent')->count();
        $totalSentMessages = $sentCampaignMessages + $sentInstantMessages;
        
        return [
            'totalCampaigns' => Campagne::count(),
            'activeCampaigns' => Campagne::where('status', 'active')->count(),
            'sentCampaignMessages' => $sentCampaignMessages,
            'sentInstantMessages' => $sentInstantMessages,
            'totalSentMessages' => $totalSentMessages,
            'deliveryRate' => $this->calculateDeliveryRate(),
            'successRate' => $this->calculateSuccessRate(),
            'campaignsByStatus' => $this->getCampaignsByStatus(),
            'monthlyCampaigns' => $this->getMonthlyCampaigns(),
            'monthlySentMessages' => $this->getMonthlySentMessages()
        ];
    }

  /**
     * Get contacts stats with messages sent
     */
    public function getContactStats(): array
    {
        return [
            'totalContacts' => Contact::count(),
            'totalGroups' => ContactGroup::count(),
            'contactsByGroups' => $this->getContactsByGroups(),
            'newContactsThisMonth' => Contact::whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->count(),
            'blacklistedContacts' => Blacklist::where('block_all_campaigns', true)->count(),
            'messagesSentToContacts' => $this->getMessagesSentToContacts()
        ];
    }

    /**
     * Get number of messages sent to contacts (from both campaigns and instant messages)
     */
    private function getMessagesSentToContacts(): array
    {
        // Use raw SQL to handle the complex aggregation with a subquery
        $query = "
            WITH contact_message_counts AS (
                SELECT 
                    c.id, 
                    c.full_name, 
                    c.phone_number, 
                    (
                        SELECT COUNT(*) 
                        FROM campagne_contacts cc 
                        WHERE cc.contact_id = c.id AND cc.status = 'sent'
                    ) + (
                        SELECT COUNT(*) 
                        FROM instant_sms_contacts isc 
                        JOIN instant_sms i ON isc.instant_sms_id = i.id
                        WHERE isc.contact_id = c.id AND i.status = 'sent'
                    ) as message_count
                FROM contacts c
            )
            SELECT 
                id, 
                full_name, 
                phone_number, 
                message_count
            FROM contact_message_counts
            WHERE message_count > 0
            ORDER BY message_count DESC
            LIMIT 10
        ";
    
        return DB::select($query);
    }
    /**
     * Get template statistics
     */
    public function getTemplateStats(): array
    {
        return [
            'totalTemplates' => Template::count(),
            'templatesByType' => $this->getTemplatesByType(),
            'templateUsage' => $this->getTemplateUsage()
        ];
    }
    
    /**
     * Get role statistics
     */
    public function getRoleStats(): array
    {
        return [
            'totalRoles' => Role::count(),
            'rolesByPermissions' => $this->getRolesByPermissions(),
            'roleUsage' => $this->getRoleUsage()
        ];
    }

    /**
     * Get roles grouped by number of permissions
     */
    private function getRolesByPermissions(): array
    {
        return DB::table('roles')
            ->select('roles.name', DB::raw('count(role_permission.permission_id) as permission_count'))
            ->leftJoin('role_permission', 'roles.id', '=', 'role_permission.role_id')
            ->groupBy('roles.name')
            ->orderBy('permission_count', 'desc')
            ->get()
            ->toArray();
    }
    private function calculateSuccessRate(): float
    {
        // Count total messages (campaign and instant)
        $totalCampaignMessages = DB::table('campagne_contacts')->count();
        $totalInstantMessages = DB::table('instant_sms')->count();
        $total = $totalCampaignMessages + $totalInstantMessages;
        
        // Count failed messages (campaign and instant)
        $failedCampaignMessages = DB::table('campagne_contacts')->where('status', 'failed')->count();
        $failedInstantMessages = DB::table('instant_sms')->where('status', 'failed')->count();
        $failed = $failedCampaignMessages + $failedInstantMessages;
        
        return $total > 0 ? round((($total - $failed) / $total) * 100, 2) : 0;
    }
    /**
     * Calculate delivery rate including both campaign and instant messages
     */
    private function calculateDeliveryRate(): float
    {
        // Count total messages (campaign and instant)
        $totalCampaignMessages = DB::table('campagne_contacts')->count();
        $totalInstantMessages = DB::table('instant_sms')->count();
        $total = $totalCampaignMessages + $totalInstantMessages;
        
        // Count sent messages (campaign and instant)
        $sentCampaignMessages = DB::table('campagne_contacts')->where('status', 'sent')->count();
        $sentInstantMessages = DB::table('instant_sms')->where('status', 'sent')->count();
        $sent = $sentCampaignMessages + $sentInstantMessages;
        
        return $total > 0 ? round(($sent / $total) * 100, 2) : 0;
    }

    /**
     * Get campaigns grouped by status
     */
    private function getCampaignsByStatus(): array
    {
        return DB::table('campagnes')
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();
    }

    /**
     * Get user activity metrics for the specified number of days
     * 
     * @param int $days
     * @return array
     */
    public function getUserActivity(int $days = 30): array
    {
        // Calculate date range
        $startDate = Carbon::now()->subDays($days);
        
        // Get top users by activity count
        $topUsers = DB::table('activity_logs')
            ->select(
                'users.id as user_id',
                'users.name as user_name',
                'roles.name as role_name',
                DB::raw('COUNT(*) as activity_count')
            )
            ->join('users', 'activity_logs.user_id', '=', 'users.id')
            ->join('roles', 'users.role_id', '=', 'roles.id')
            ->where('activity_logs.performed_at', '>=', $startDate)
            ->groupBy('users.id', 'users.name', 'roles.name')
            ->orderBy('activity_count', 'desc')
            ->limit(10)
            ->get()
            ->toArray();
        
        // Get action breakdown
        $actionBreakdown = DB::table('activity_logs')
            ->select('action', DB::raw('COUNT(*) as count'))
            ->where('performed_at', '>=', $startDate)
            ->groupBy('action')
            ->orderBy('count', 'desc')
            ->limit(8)
            ->get()
            ->toArray();
        
        // Get daily activity counts
        $dailyActivity = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i);
            $formattedDate = $date->format('Y-m-d');
            
            $count = DB::table('activity_logs')
                ->whereDate('performed_at', $date)
                ->count();
                
            $dailyActivity[] = [
                'date' => $formattedDate,
                'count' => $count
            ];
        }
        
        return [
            'top_users' => $topUsers,
            'action_breakdown' => $actionBreakdown,
            'daily_activity' => $dailyActivity,
            'total_activities' => DB::table('activity_logs')
                ->where('performed_at', '>=', $startDate)
                ->count(),
            'period' => $days . ' days'
        ];
    }

    /**
     * Get contact growth metrics over months
     * 
     * @param int $months
     * @return array
     */
    public function getContactGrowth(int $months = 6): array
    {
        $result = [];
        
        for ($i = $months - 1; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $month = $date->format('M');
            $year = $date->format('Y');
            $label = "{$month} {$year}";
            
            $newContacts = Contact::whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->count();
                
            $blacklisted = Blacklist::whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->where('block_all_campaigns', true)
                ->count();
                
            // Calculate the net growth (new contacts minus blacklisted)
            $netGrowth = $newContacts - $blacklisted;
            
            // Calculate messages sent to contacts this month (both campaign and instant)
            $campaignMessages = CampagneContact::whereMonth('sent_at', $date->month)
                ->whereYear('sent_at', $date->year)
                ->where('status', 'sent')
                ->count();
                
            $instantMessages = InstantSMS::whereMonth('sent_at', $date->month)
                ->whereYear('sent_at', $date->year)
                ->where('status', 'sent')
                ->count();
            
            $result[] = [
                'label' => $label,
                'new_contacts' => $newContacts,
                'blacklisted' => $blacklisted,
                'net_growth' => $netGrowth,
                'campaign_messages' => $campaignMessages,
                'instant_messages' => $instantMessages,
                'total_messages' => $campaignMessages + $instantMessages
            ];
        }
        
        return $result;
    }

    /**
     * Get monthly campaign count for the last X months
     */
    private function getMonthlyCampaigns(): array
    {
        $result = [];
        
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $month = $date->format('M');
            $year = $date->format('Y');
            
            $count = Campagne::whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->count();
                
            $result[] = [
                'month' => $month,
                'year' => $year,
                'count' => $count
            ];
        }
        
        return $result;
    }

    /**
     * Get monthly sent messages count for the last X months
     * (includes both campaign and instant messages)
     */
    private function getMonthlySentMessages(): array
    {
        $result = [];
        
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $month = $date->format('M');
            $year = $date->format('Y');
            
            $campaignMessages = CampagneContact::whereMonth('sent_at', $date->month)
                ->whereYear('sent_at', $date->year)
                ->where('status', 'sent')
                ->count();
                
            $instantMessages = InstantSMS::whereMonth('sent_at', $date->month)
                ->whereYear('sent_at', $date->year)
                ->where('status', 'sent')
                ->count();
                
            $result[] = [
                'month' => $month,
                'year' => $year,
                'campaign_messages' => $campaignMessages,
                'instant_messages' => $instantMessages,
                'total_messages' => $campaignMessages + $instantMessages
            ];
        }
        
        return $result;
    }

    /**
     * Get contacts by group distribution
     */
    private function getContactsByGroups(): array
    {
        return DB::table('contact_groups')
            ->select('contact_groups.name', DB::raw('count(contact_group_members.contact_id) as count'))
            ->leftJoin('contact_group_members', 'contact_groups.id', '=', 'contact_group_members.group_id')
            ->groupBy('contact_groups.name')
            ->orderBy('count', 'desc')
            ->take(10)
            ->get()
            ->toArray();
    }

    /**
     * Get templates grouped by type
     */
    private function getTemplatesByType(): array
    {
        return DB::table('templates')
            ->select('type', DB::raw('count(*) as count'))
            ->groupBy('type')
            ->pluck('count', 'type')
            ->toArray();
    }

    /**
     * Get role usage statistics
     */
    private function getRoleUsage(): array
    {
        return DB::table('roles')
            ->select('roles.name', DB::raw('count(users.id) as usage_count'))
            ->leftJoin('users', 'roles.id', '=', 'users.role_id')
            ->groupBy('roles.name')
            ->orderBy('usage_count', 'desc')
            ->take(10)
            ->get()
            ->toArray();
    }

    /**
     * Get template usage statistics
     */
    private function getTemplateUsage(): array
    {
        // Use subqueries to count template usage across different models
        $query = "
            WITH campaign_usage AS (
                SELECT 
                    t.id, 
                    t.name, 
                    t.type,
                    COUNT(DISTINCT c.id) as campaign_usage_count
                FROM templates t
                LEFT JOIN campagnes c ON t.id = c.template_id
                GROUP BY t.id, t.name, t.type
            ), 
            instant_usage AS (
                SELECT 
                    t.id, 
                    t.name, 
                    t.type,
                    COUNT(DISTINCT i.id) as instant_usage_count
                FROM templates t
                LEFT JOIN (
                    SELECT id, template_id 
                    FROM instant_sms 
                    WHERE template_id IS NOT NULL
                ) i ON t.id = i.template_id
                GROUP BY t.id, t.name, t.type
            )
            SELECT 
                COALESCE(cu.id, iu.id) as id,
                COALESCE(cu.name, iu.name) as name,
                COALESCE(cu.type, iu.type) as type,
                COALESCE(cu.campaign_usage_count, 0) as campaign_usage,
                COALESCE(iu.instant_usage_count, 0) as instant_usage,
                COALESCE(cu.campaign_usage_count, 0) + COALESCE(iu.instant_usage_count, 0) as total_usage
            FROM campaign_usage cu
            FULL OUTER JOIN instant_usage iu ON cu.id = iu.id
            WHERE COALESCE(cu.campaign_usage_count, 0) + COALESCE(iu.instant_usage_count, 0) > 0
            ORDER BY total_usage DESC
            LIMIT 10
        ";

        return DB::select($query);
    }


    /**
     * Get campaign performance data
     * 
     * @param int $limit
     * @return array
     */
    public function getCampaignPerformance(int $limit = 10): array
    {
        // PostgreSQL compatible query
        $query = DB::table('campagnes')
            ->select(
                'campagnes.id',
                'campagnes.name',
                DB::raw('(SELECT COUNT(*) FROM campagne_contacts WHERE campagne_contacts.campagne_id = campagnes.id) as total_recipients'),
                DB::raw('(SELECT COUNT(*) FROM campagne_contacts WHERE campagne_contacts.campagne_id = campagnes.id AND campagne_contacts.status = \'sent\') as sent_count'),
                DB::raw('(SELECT COUNT(*) FROM campagne_contacts WHERE campagne_contacts.campagne_id = campagnes.id AND campagne_contacts.status = \'failed\') as failed_count')
            )
            ->whereRaw('(SELECT COUNT(*) FROM campagne_contacts WHERE campagne_contacts.campagne_id = campagnes.id) > 0');
            
        $campaigns = $query->get()->map(function($item) {
            return [
                'id' => $item->id,
                'name' => $item->name,
                'total_recipients' => $item->total_recipients,
                'sent_count' => $item->sent_count,
                'failed_count' => $item->failed_count,
                'success_rate' => $item->total_recipients > 0 
                    ? round(($item->sent_count / $item->total_recipients) * 100, 2) 
                    : 0
            ];
        })
        ->sortByDesc('success_rate')
        ->take($limit)
        ->values()
        ->toArray();
            
        return $campaigns;
    }

/**
 * Get delivery data grouped by hour
 * 
 * @return array
 */
public function getDeliveryByTime(): array
{
    // Initialize hourly data array with placeholders
    $hourlyData = array_map(function($hour) {
        return [
            'campaign' => 0,
            'instant' => 0,
            'total' => 0
        ];
    }, range(0, 23));
    
    // Get campaign messages by hour
    $campaignResults = DB::table('campagne_contacts')
        ->select(DB::raw('EXTRACT(HOUR FROM sent_at) as hour'), DB::raw('COUNT(*) as count'))
        ->where('status', 'sent')
        ->whereNotNull('sent_at')
        ->groupBy('hour')
        ->orderBy('hour')
        ->get();
        
    // Get instant messages by hour
    $instantResults = DB::table('instant_sms')
        ->select(DB::raw('EXTRACT(HOUR FROM sent_at) as hour'), DB::raw('COUNT(*) as count'))
        ->where('status', 'sent')
        ->whereNotNull('sent_at')
        ->groupBy('hour')
        ->orderBy('hour')
        ->get();
    
    // Update hourly data with campaign messages
    foreach ($campaignResults as $result) {
        $hourlyData[$result->hour]['campaign'] = $result->count;
    }
    
    // Update hourly data with instant messages
    foreach ($instantResults as $result) {
        $hourlyData[$result->hour]['instant'] = $result->count;
    }
    
    // Calculate total for each hour
    foreach ($hourlyData as &$hourData) {
        $hourData['total'] = $hourData['campaign'] + $hourData['instant'];
    }
    
    return $hourlyData;
}

    /**
     * Get delivery data grouped by day of week
     * 
     * @return array
     */
    public function getDeliveryByDay(): array
    {
        // Get campaign messages by day
        $campaignResults = DB::table('campagne_contacts')
            ->select(DB::raw('EXTRACT(DOW FROM sent_at) as day'), DB::raw('COUNT(*) as count'))
            ->where('status', 'sent')
            ->whereNotNull('sent_at')
            ->groupBy('day')
            ->orderBy('day')
            ->pluck('count', 'day')
            ->toArray();
            
        // Get instant messages by day
        $instantResults = DB::table('instant_sms')
            ->select(DB::raw('EXTRACT(DOW FROM sent_at) as day'), DB::raw('COUNT(*) as count'))
            ->where('status', 'sent')
            ->whereNotNull('sent_at')
            ->groupBy('day')
            ->orderBy('day')
            ->pluck('count', 'day')
            ->toArray();
        
        // Map day numbers to names (PostgreSQL uses 0-6 for Sunday-Saturday)
        $dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        $formattedData = [];
        
        // Merge the two datasets
        for ($i = 0; $i < 7; $i++) {
            $campaignCount = $campaignResults[$i] ?? 0;
            $instantCount = $instantResults[$i] ?? 0;
            $formattedData[$dayNames[$i]] = [
                'campaign' => $campaignCount,
                'instant' => $instantCount,
                'total' => $campaignCount + $instantCount
            ];
        }
        
        return $formattedData;
    }

    /**
     * Get monthly activity data for the last X months
     * 
     * @param int $months
     * @return array
     */
    public function getMonthlyActivity(int $months = 6): array
    {
        $result = [];
        
        for ($i = $months - 1; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $month = $date->format('M');
            $year = $date->format('Y');
            $label = "{$month} {$year}";
            
            // Campaign messages
            $sentCampaignMessages = CampagneContact::whereMonth('sent_at', $date->month)
                ->whereYear('sent_at', $date->year)
                ->where('status', 'sent')
                ->count();
            
            // Instant messages
            $sentInstantMessages = InstantSMS::whereMonth('sent_at', $date->month)
                ->whereYear('sent_at', $date->year)
                ->where('status', 'sent')
                ->count();
                
            $campaigns = Campagne::whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->count();
                
            $contacts = Contact::whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->count();
                
            $instantSMS = InstantSMS::whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->count();
                
            $result[] = [
                'label' => $label,
                'campaign_messages' => $sentCampaignMessages,
                'instant_messages' => $sentInstantMessages,
                'total_messages' => $sentCampaignMessages + $sentInstantMessages,
                'contacts' => $contacts,
                'instant_sms' => $instantSMS
            ];
        }
        
        return $result;
    }

    /**
     * Get campaign performance by type
     * 
     * @return array
     */
    public function getCampaignTypePerformance(): array
    {
        // PostgreSQL compatible query
        $query = DB::table('campagnes')
            ->join('types', 'campagnes.type_id', '=', 'types.id')
            ->select(
                'types.id',
                'types.name',
                DB::raw('COUNT(campagnes.id) as campaign_count'),
                DB::raw('SUM((SELECT COUNT(*) FROM campagne_contacts WHERE campagne_contacts.campagne_id = campagnes.id)) as total_recipients'),
                DB::raw('SUM((SELECT COUNT(*) FROM campagne_contacts WHERE campagne_contacts.campagne_id = campagnes.id AND campagne_contacts.status = \'sent\')) as sent_count')
            )
            ->groupBy('types.id', 'types.name')
            ->having(DB::raw('COUNT(campagnes.id)'), '>', 0);
            
        $typePerformance = $query->get()->map(function($item) {
            return [
                'id' => $item->id,
                'name' => $item->name,
                'campaign_count' => $item->campaign_count,
                'total_recipients' => $item->total_recipients,
                'sent_count' => $item->sent_count,
                'success_rate' => $item->total_recipients > 0 
                    ? round(($item->sent_count / $item->total_recipients) * 100, 2) 
                    : 0
            ];
        })
        ->sortByDesc('success_rate')
        ->values()
        ->toArray();
            
        return $typePerformance;
    }

    /**
     * Get template performance metrics
     * 
     * @return array
     */
    public function getTemplatePerformance(): array
    {
        // PostgreSQL compatible query for campaign templates
        $campaignQuery = DB::table('templates')
            ->select(
                'templates.id',
                'templates.name',
                'templates.type',
                DB::raw('COUNT(DISTINCT campagnes.id) as usage_count'),
                DB::raw('SUM((SELECT COUNT(*) FROM campagne_contacts WHERE campagne_contacts.campagne_id = campagnes.id)) as total_recipients'),
                DB::raw('SUM((SELECT COUNT(*) FROM campagne_contacts WHERE campagne_contacts.campagne_id = campagnes.id AND campagne_contacts.status = \'sent\')) as sent_count')
            )
            ->leftJoin('campagnes', 'templates.id', '=', 'campagnes.template_id')
            ->groupBy('templates.id', 'templates.name', 'templates.type');
            
        // Query for instant message templates
        $instantQuery = DB::table('templates')
            ->select(
                'templates.id',
                'templates.name',
                'templates.type',
                DB::raw('COUNT(DISTINCT instant_sms.id) as usage_count'),
                DB::raw('COUNT(DISTINCT instant_sms.id) as total_recipients'),
                DB::raw('SUM(CASE WHEN instant_sms.status = \'sent\' THEN 1 ELSE 0 END) as sent_count')
            )
            ->leftJoin('instant_sms', 'templates.id', '=', 'instant_sms.template_id')
            ->groupBy('templates.id', 'templates.name', 'templates.type');
            
        // Get campaign template performance
        $campaignPerformance = $campaignQuery->get();
        
        // Get instant template performance
        $instantPerformance = $instantQuery->get();
        
        // Merge the results
        $templatePerformance = [];
        
        // Process campaign templates first
        foreach ($campaignPerformance as $template) {
            $templatePerformance[$template->id] = [
                'id' => $template->id,
                'name' => $template->name,
                'type' => $template->type,
                'campaign_usage' => $template->usage_count,
                'instant_usage' => 0,
                'total_recipients' => $template->total_recipients,
                'sent_count' => $template->sent_count,
                'success_rate' => $template->total_recipients > 0 
                    ? round(($template->sent_count / $template->total_recipients) * 100, 2) 
                    : 0
            ];
        }
        
        // Merge with instant templates
        foreach ($instantPerformance as $template) {
            if (isset($templatePerformance[$template->id])) {
                // Update existing template
                $templatePerformance[$template->id]['instant_usage'] = $template->usage_count;
                $templatePerformance[$template->id]['total_recipients'] += $template->total_recipients;
                $templatePerformance[$template->id]['sent_count'] += $template->sent_count;
                $templatePerformance[$template->id]['success_rate'] = $templatePerformance[$template->id]['total_recipients'] > 0 
                    ? round(($templatePerformance[$template->id]['sent_count'] / $templatePerformance[$template->id]['total_recipients']) * 100, 2) 
                    : 0;
                } else {
                // Add new template that was only used in instant messages
                $templatePerformance[$template->id] = [
                    'id' => $template->id,
                    'name' => $template->name,
                    'type' => $template->type,
                    'campaign_usage' => 0,
                    'instant_usage' => $template->usage_count,
                    'total_recipients' => $template->total_recipients,
                    'sent_count' => $template->sent_count,
                    'success_rate' => $template->total_recipients > 0 
                        ? round(($template->sent_count / $template->total_recipients) * 100, 2) 
                        : 0
                ];
            }
        }
        
        // Sort by success rate and convert to array
        return collect($templatePerformance)
            ->sortByDesc('success_rate')
            ->values()
            ->toArray();
    }

    /**
     * Generate Campaign Performance Report
     * 
     * @param array $filters
     * @return array
     */
    public function generateCampaignPerformanceReport(array $filters = []): array
    {
        // Set default values for filters
        $startDate = $filters['start_date'] ?? Carbon::now()->subDays(30)->startOfDay();
        $endDate = $filters['end_date'] ?? Carbon::now()->endOfDay();
        $status = $filters['status'] ?? null;
        
        // Base query
        $query = Campagne::query()
            ->whereBetween('created_at', [$startDate, $endDate]);
            
        // Apply status filter if provided
        if ($status) {
            $query->where('status', $status);
        }
        
        // Get campaigns
        $campaigns = $query->get();
        
        // Format data for the report
        $data = [];
        $totalRecipients = 0;
        $totalSent = 0;
        $totalFailed = 0;
        
        foreach ($campaigns as $campaign) {
            // Get counts directly from the database for better performance
            $recipients = CampagneContact::where('campagne_id', $campaign->id)->count();
            $sent = CampagneContact::where('campagne_id', $campaign->id)
                ->where('status', 'sent')
                ->count();
            $failed = CampagneContact::where('campagne_id', $campaign->id)
                ->where('status', 'failed')
                ->count();
                
            // Calculate success rate
            $successRate = $recipients > 0 ? round(($sent / $recipients) * 100, 2) : 0;
            
            // Add to totals
            $totalRecipients += $recipients;
            $totalSent += $sent;
            $totalFailed += $failed;
            
            // Add to data array
            $data[] = [
                'id' => $campaign->id,
                'name' => $campaign->name,
                'status' => $campaign->status,
                'created_at' => $campaign->created_at->format('Y-m-d H:i'),
                'total_recipients' => $recipients,
                'sent_count' => $sent,
                'failed_count' => $failed,
                'success_rate' => $successRate
            ];
        }
        
        // Calculate overall success rate
        $overallSuccessRate = $totalRecipients > 0 ? round(($totalSent / $totalRecipients) * 100, 2) : 0;
        
        // Prepare stats for report
        $stats = [
            'totalCampaigns' => count($campaigns),
            'totalRecipients' => $totalRecipients,
            'totalSent' => $totalSent,
            'totalFailed' => $totalFailed,
            'overallSuccessRate' => $overallSuccessRate
        ];
        
        // Prepare report metadata
        $dateRangeText = 'Date Range: ' . $startDate->format('Y-m-d') . ' to ' . $endDate->format('Y-m-d');
        $statusText = $status ? 'Status: ' . ucfirst($status) : 'Status: All';
        $generatedAt = Carbon::now()->format('Y-m-d H:i:s');
        
        return [
            'dateRangeText' => $dateRangeText,
            'statusText' => $statusText,
            'generatedAt' => $generatedAt,
            'stats' => $stats,
            'data' => $data
        ];
    }

    /**
     * Generate Message Delivery Report
     * 
     * @param array $filters
     * @return array
     */
    public function generateMessageDeliveryReport(array $filters = []): array
    {
        // Set default values for filters
        $startDate = $filters['start_date'] ?? Carbon::now()->subDays(30)->startOfDay();
        $endDate = $filters['end_date'] ?? Carbon::now()->endOfDay();
        $messageType = $filters['message_type'] ?? 'all'; // 'campaign', 'instant', or 'all'
        
        // Init counters for statistics
        $totalMessages = 0;
        $deliveredMessages = 0;
        $failedMessages = 0;
        $pendingMessages = 0;
        
        // Get campaign messages data if requested
        $campaignData = [];
        if ($messageType === 'all' || $messageType === 'campaign') {
            $campaignMessages = CampagneContact::whereBetween('created_at', [$startDate, $endDate])->get();
            
            foreach ($campaignMessages as $message) {
                $totalMessages++;
                
                if ($message->status === 'sent') {
                    $deliveredMessages++;
                } elseif ($message->status === 'failed') {
                    $failedMessages++;
                } elseif ($message->status === 'pending') {
                    $pendingMessages++;
                }
                
                // Get campaign and contact details
                $campaign = Campagne::find($message->campagne_id);
                $contact = Contact::find($message->contact_id);
                
                $campaignData[] = [
                    'id' => $message->id,
                    'type' => 'Campaign',
                    'campaign_name' => $campaign ? $campaign->name : 'Unknown',
                    'recipient' => $contact ? $contact->full_name : 'Unknown',
                    'phone_number' => $contact ? $contact->phone_number : 'Unknown',
                    'status' => $message->status,
                    'created_at' => $message->created_at->format('Y-m-d H:i'),
                    'sent_at' => $message->sent_at ? $message->sent_at->format('Y-m-d H:i') : 'N/A'
                ];
            }
        }
        
        // Get instant messages data if requested
        $instantData = [];
        if ($messageType === 'all' || $messageType === 'instant') {
            $instantMessages = InstantSMS::whereBetween('created_at', [$startDate, $endDate])->get();
            
            foreach ($instantMessages as $message) {
                $totalMessages++;
                
                if ($message->status === 'sent') {
                    $deliveredMessages++;
                } elseif ($message->status === 'failed') {
                    $failedMessages++;
                } elseif ($message->status === 'pending') {
                    $pendingMessages++;
                }
                
                // Get contact details
                $contact = Contact::find($message->contact_id);
                
                $instantData[] = [
                    'id' => $message->id,
                    'type' => 'Instant',
                    'campaign_name' => 'N/A',
                    'recipient' => $contact ? $contact->full_name : 'Unknown',
                    'phone_number' => $contact ? $contact->phone_number : 'Unknown',
                    'status' => $message->status,
                    'created_at' => $message->created_at->format('Y-m-d H:i'),
                    'sent_at' => $message->sent_at ? $message->sent_at->format('Y-m-d H:i') : 'N/A'
                ];
            }
        }
        
        // Merge data based on message type
        $mergedData = [];
        if ($messageType === 'all') {
            $mergedData = array_merge($campaignData, $instantData);
            // Sort by created_at
            usort($mergedData, function($a, $b) {
                return strtotime($b['created_at']) - strtotime($a['created_at']);
            });
        } elseif ($messageType === 'campaign') {
            $mergedData = $campaignData;
        } else {
            $mergedData = $instantData;
        }
        
        // Calculate delivery rate
        $deliveryRate = $totalMessages > 0 ? round(($deliveredMessages / $totalMessages) * 100, 2) : 0;
        
        // Prepare stats for report
        $stats = [
            'totalMessages' => $totalMessages,
            'deliveredMessages' => $deliveredMessages,
            'failedMessages' => $failedMessages,
            'pendingMessages' => $pendingMessages,
            'deliveryRate' => $deliveryRate
        ];
        
        // Prepare report metadata
        $dateRangeText = 'Date Range: ' . $startDate->format('Y-m-d') . ' to ' . $endDate->format('Y-m-d');
        $messageTypeText = 'Message Type: ' . ucfirst($messageType);
        $generatedAt = Carbon::now()->format('Y-m-d H:i:s');
        
        return [
            'dateRangeText' => $dateRangeText,
            'messageTypeText' => $messageTypeText,
            'generatedAt' => $generatedAt,
            'stats' => $stats,
            'data' => $mergedData
        ];
    }

    /**
     * Export campaign performance report as PDF
     * 
     * @param array $filters
     * @return string File path
     */
    public function exportCampaignPerformanceReportPDF(array $filters = []): string
    {
        // Generate report data
        $reportData = $this->generateCampaignPerformanceReport($filters);
        
        // Render view with report data
        $html = View::make('reports.campaign_performance_pdf', $reportData)->render();
        
        // Use PDF export service to generate the file
        return $this->pdfExportService->generatePDF($html, 'campaign_performance_report');
    }

    /**
     * Export message delivery report as PDF
     * 
     * @param array $filters
     * @return string File path
     */
    public function exportMessageDeliveryReportPDF(array $filters = []): string
    {
        // Generate report data
        $reportData = $this->generateMessageDeliveryReport($filters);
        
        // Render view with report data
        $html = View::make('reports.message_delivery_pdf', $reportData)->render();
        
        // Use PDF export service to generate the file
        return $this->pdfExportService->generatePDF($html, 'message_delivery_report');
    }

    /**
     * Export campaign performance report as Excel
     * 
     * @param array $filters
     * @return string File path
     */
    public function exportCampaignPerformanceReportExcel(array $filters = []): string
    {
        // Generate report data
        $reportData = $this->generateCampaignPerformanceReport($filters);
        
        // Create spreadsheet
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // Set headers
        $sheet->setCellValue('A1', 'Campaign Performance Report');
        $sheet->setCellValue('A2', $reportData['dateRangeText']);
        $sheet->setCellValue('A3', $reportData['statusText']);
        $sheet->setCellValue('A4', 'Generated At: ' . $reportData['generatedAt']);
        
        // Add summary stats
        $sheet->setCellValue('A6', 'Total Campaigns:');
        $sheet->setCellValue('B6', $reportData['stats']['totalCampaigns']);
        $sheet->setCellValue('A7', 'Total Recipients:');
        $sheet->setCellValue('B7', $reportData['stats']['totalRecipients']);
        $sheet->setCellValue('A8', 'Total Sent:');
        $sheet->setCellValue('B8', $reportData['stats']['totalSent']);
        $sheet->setCellValue('A9', 'Total Failed:');
        $sheet->setCellValue('B9', $reportData['stats']['totalFailed']);
        $sheet->setCellValue('A10', 'Overall Success Rate:');
        $sheet->setCellValue('B10', $reportData['stats']['overallSuccessRate'] . '%');
        
        // Table headers (row 12)
        $sheet->setCellValue('A12', 'ID');
        $sheet->setCellValue('B12', 'Name');
        $sheet->setCellValue('C12', 'Status');
        $sheet->setCellValue('D12', 'Created At');
        $sheet->setCellValue('E12', 'Total Recipients');
        $sheet->setCellValue('F12', 'Sent');
        $sheet->setCellValue('G12', 'Failed');
        $sheet->setCellValue('H12', 'Success Rate (%)');
        
        // Add data rows
        $row = 13;
        foreach ($reportData['data'] as $campaign) {
            $sheet->setCellValue('A' . $row, $campaign['id']);
            $sheet->setCellValue('B' . $row, $campaign['name']);
            $sheet->setCellValue('C' . $row, $campaign['status']);
            $sheet->setCellValue('D' . $row, $campaign['created_at']);
            $sheet->setCellValue('E' . $row, $campaign['total_recipients']);
            $sheet->setCellValue('F' . $row, $campaign['sent_count']);
            $sheet->setCellValue('G' . $row, $campaign['failed_count']);
            $sheet->setCellValue('H' . $row, $campaign['success_rate']);
            $row++;
        }
        
        // Auto-size columns
        foreach (range('A', 'H') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }
        
        // Create file path
        $fileName = 'campaign_performance_report_' . date('Y-m-d_H-i-s') . '.xlsx';
        $filePath = storage_path('app/reports/' . $fileName);
        
        // Ensure directory exists
        if (!file_exists(storage_path('app/reports'))) {
            mkdir(storage_path('app/reports'), 0755, true);
        }
        
        // Save spreadsheet
        $writer = new Xlsx($spreadsheet);
        $writer->save($filePath);
        
        return $filePath;
    }

    /**
     * Export message delivery report as Excel
     * 
     * @param array $filters
     * @return string File path
     */
    public function exportMessageDeliveryReportExcel(array $filters = []): string
    {
        // Generate report data
        $reportData = $this->generateMessageDeliveryReport($filters);
        
        // Create spreadsheet
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // Set headers
        $sheet->setCellValue('A1', 'Message Delivery Report');
        $sheet->setCellValue('A2', $reportData['dateRangeText']);
        $sheet->setCellValue('A3', $reportData['messageTypeText']);
        $sheet->setCellValue('A4', 'Generated At: ' . $reportData['generatedAt']);
        
        // Add summary stats
        $sheet->setCellValue('A6', 'Total Messages:');
        $sheet->setCellValue('B6', $reportData['stats']['totalMessages']);
        $sheet->setCellValue('A7', 'Delivered Messages:');
        $sheet->setCellValue('B7', $reportData['stats']['deliveredMessages']);
        $sheet->setCellValue('A8', 'Failed Messages:');
        $sheet->setCellValue('B8', $reportData['stats']['failedMessages']);
        $sheet->setCellValue('A9', 'Pending Messages:');
        $sheet->setCellValue('B9', $reportData['stats']['pendingMessages']);
        $sheet->setCellValue('A10', 'Delivery Rate:');
        $sheet->setCellValue('B10', $reportData['stats']['deliveryRate'] . '%');
        
        // Table headers (row 12)
        $sheet->setCellValue('A12', 'ID');
        $sheet->setCellValue('B12', 'Type');
        $sheet->setCellValue('C12', 'Campaign Name');
        $sheet->setCellValue('D12', 'Recipient');
        $sheet->setCellValue('E12', 'Phone Number');
        $sheet->setCellValue('F12', 'Status');
        $sheet->setCellValue('G12', 'Created At');
        $sheet->setCellValue('H12', 'Sent At');
        
        // Add data rows
        $row = 13;
        foreach ($reportData['data'] as $message) {
            $sheet->setCellValue('A' . $row, $message['id']);
            $sheet->setCellValue('B' . $row, $message['type']);
            $sheet->setCellValue('C' . $row, $message['campaign_name']);
            $sheet->setCellValue('D' . $row, $message['recipient']);
            $sheet->setCellValue('E' . $row, $message['phone_number']);
            $sheet->setCellValue('F' . $row, $message['status']);
            $sheet->setCellValue('G' . $row, $message['created_at']);
            $sheet->setCellValue('H' . $row, $message['sent_at']);
            $row++;
        }
        
        // Auto-size columns
        foreach (range('A', 'H') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }
        
        // Create file path
        $fileName = 'message_delivery_report_' . date('Y-m-d_H-i-s') . '.xlsx';
        $filePath = storage_path('app/reports/' . $fileName);
        
        // Ensure directory exists
        if (!file_exists(storage_path('app/reports'))) {
            mkdir(storage_path('app/reports'), 0755, true);
        }
        
        // Save spreadsheet
        $writer = new Xlsx($spreadsheet);
        $writer->save($filePath);
        
        return $filePath;
    }
    /**
     * Export message delivery report as CSV
     * 
     * @param array $filters
     * @return string File content
     */
    public function exportMessageDeliveryCsv(array $filters = []): string
    {
        // Get report data
        $reportData = $this->generateMessageDeliveryReport($filters);
        
        // Create a temporary spreadsheet
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // Set headers
        $sheet->setCellValue('A1', 'Message Delivery Report');
        $sheet->setCellValue('A2', $reportData['dateRangeText']);
        $sheet->setCellValue('A3', $reportData['messageTypeText']);
        $sheet->setCellValue('A4', 'Generated At: ' . $reportData['generatedAt']);
        
        // Add summary stats
        $sheet->setCellValue('A6', 'Total Messages:');
        $sheet->setCellValue('B6', $reportData['stats']['totalMessages']);
        $sheet->setCellValue('A7', 'Delivered Messages:');
        $sheet->setCellValue('B7', $reportData['stats']['deliveredMessages']);
        $sheet->setCellValue('A8', 'Failed Messages:');
        $sheet->setCellValue('B8', $reportData['stats']['failedMessages']);
        $sheet->setCellValue('A9', 'Pending Messages:');
        $sheet->setCellValue('B9', $reportData['stats']['pendingMessages']);
        $sheet->setCellValue('A10', 'Delivery Rate:');
        $sheet->setCellValue('B10', $reportData['stats']['deliveryRate'] . '%');
        
        // Table headers (row 12)
        $sheet->setCellValue('A12', 'ID');
        $sheet->setCellValue('B12', 'Type');
        $sheet->setCellValue('C12', 'Campaign Name');
        $sheet->setCellValue('D12', 'Recipient');
        $sheet->setCellValue('E12', 'Phone Number');
        $sheet->setCellValue('F12', 'Status');
        $sheet->setCellValue('G12', 'Created At');
        $sheet->setCellValue('H12', 'Sent At');
        
        // Add data rows
        $row = 13;
        foreach ($reportData['data'] as $message) {
            $sheet->setCellValue('A' . $row, $message['id']);
            $sheet->setCellValue('B' . $row, $message['type']);
            $sheet->setCellValue('C' . $row, $message['campaign_name']);
            $sheet->setCellValue('D' . $row, $message['recipient']);
            $sheet->setCellValue('E' . $row, $message['phone_number']);
            $sheet->setCellValue('F' . $row, $message['status']);
            $sheet->setCellValue('G' . $row, $message['created_at']);
            $sheet->setCellValue('H' . $row, $message['sent_at']);
            $row++;
        }
        
        // Create temporary file
        $tempFile = tempnam(sys_get_temp_dir(), 'message_report_');
        
        // Save as CSV
        $writer = new Csv($spreadsheet);
        $writer->save($tempFile);
        
        // Read file content
        $content = file_get_contents($tempFile);
        
        // Remove temp file
        @unlink($tempFile);
        
        return $content;
    }
    
    /**
     * Export message delivery report as XLSX
     * 
     * @param array $filters
     * @return string File content
     */
    public function exportMessageDeliveryXlsx(array $filters = []): string
    {
        // Get report data
        $reportData = $this->generateMessageDeliveryReport($filters);
        
        // Create spreadsheet
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Message Delivery Report');
        
        // Style for headers
        $headerStyle = [
            'font' => [
                'bold' => true,
                'size' => 12,
                'color' => ['rgb' => '000000'],
            ],
            'fill' => [
                'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                'startColor' => ['rgb' => 'E9ECEF'],
            ],
        ];
        
        // Set headers
        $sheet->setCellValue('A1', 'Message Delivery Report');
        $sheet->setCellValue('A2', $reportData['dateRangeText']);
        $sheet->setCellValue('A3', $reportData['messageTypeText']);
        $sheet->setCellValue('A4', 'Generated At: ' . $reportData['generatedAt']);
        
        // Add summary stats
        $sheet->setCellValue('A6', 'Total Messages:');
        $sheet->setCellValue('B6', $reportData['stats']['totalMessages']);
        $sheet->setCellValue('A7', 'Delivered Messages:');
        $sheet->setCellValue('B7', $reportData['stats']['deliveredMessages']);
        $sheet->setCellValue('A8', 'Failed Messages:');
        $sheet->setCellValue('B8', $reportData['stats']['failedMessages']);
        $sheet->setCellValue('A9', 'Pending Messages:');
        $sheet->setCellValue('B9', $reportData['stats']['pendingMessages']);
        $sheet->setCellValue('A10', 'Delivery Rate:');
        $sheet->setCellValue('B10', $reportData['stats']['deliveryRate'] . '%');
        
        // Table headers (row 12)
        $sheet->setCellValue('A12', 'ID');
        $sheet->setCellValue('B12', 'Type');
        $sheet->setCellValue('C12', 'Campaign Name');
        $sheet->setCellValue('D12', 'Recipient');
        $sheet->setCellValue('E12', 'Phone Number');
        $sheet->setCellValue('F12', 'Status');
        $sheet->setCellValue('G12', 'Created At');
        $sheet->setCellValue('H12', 'Sent At');
        
        // Apply header style
        $sheet->getStyle('A12:H12')->applyFromArray($headerStyle);
        
        // Add data rows
        $row = 13;
        foreach ($reportData['data'] as $message) {
            $sheet->setCellValue('A' . $row, $message['id']);
            $sheet->setCellValue('B' . $row, $message['type']);
            $sheet->setCellValue('C' . $row, $message['campaign_name']);
            $sheet->setCellValue('D' . $row, $message['recipient']);
            $sheet->setCellValue('E' . $row, $message['phone_number']);
            $sheet->setCellValue('F' . $row, $message['status']);
            $sheet->setCellValue('G' . $row, $message['created_at']);
            $sheet->setCellValue('H' . $row, $message['sent_at']);
            
            // Color coding for status
            if ($message['status'] === 'sent') {
                $sheet->getStyle('F' . $row)->getFill()
                    ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
                    ->getStartColor()->setRGB('D1FAE5');
            } elseif ($message['status'] === 'failed') {
                $sheet->getStyle('F' . $row)->getFill()
                    ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
                    ->getStartColor()->setRGB('FEE2E2');
            }
            
            $row++;
        }
        
        // Auto-size columns
        foreach (range('A', 'H') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }
        
        // Create temporary file
        $tempFile = tempnam(sys_get_temp_dir(), 'message_report_');
        
        // Save as XLSX
        $writer = new Xlsx($spreadsheet);
        $writer->save($tempFile);
        
        // Read file content
        $content = file_get_contents($tempFile);
        
        // Remove temp file
        @unlink($tempFile);
        
        return $content;
    }
    
    /**
     * Export campaign report as PDF using the PDFExportService
     * 
     * @param array $filters
     * @return string PDF content
     */
    public function exportCampaignReportPDF(array $filters = []): string
    {
        // Get report data
        $reportData = $this->generateCampaignReport($filters);
        
        // Use the PDF export service to generate the PDF
        return $this->pdfExportService->generateCampaignReportPDF($reportData['data'], $filters);
    }
    
    /**
     * Export contact report as PDF using the PDFExportService
     * 
     * @param array $filters
     * @return string PDF content
     */
    public function exportContactReportPDF(array $filters = []): string
    {
        // Get report data
        $reportData = $this->generateContactReport($filters);
        
        // Use the PDF export service to generate the PDF
        return $this->pdfExportService->generateContactReportPDF($reportData['data'], $filters);
    }
    
    /**
     * Export message report as PDF using the PDFExportService
     * 
     * @param array $filters
     * @return string PDF content
     */
    public function exportMessageReportPDF(array $filters = []): string
    {
        // Get report data
        $reportData = $this->generateMessageDeliveryReport($filters);
        
        // Use the PDF export service to generate the PDF
        return $this->pdfExportService->generateMessageReportPDF($reportData);
    }
    /**
 * Generate Campaign Report
 * 
 * @param array $filters
 * @return array
 */
public function generateCampaignReport(array $filters = []): array
{
    // Set default values for filters
    $startDate = $filters['startDate'] ?? Carbon::now()->subDays(30)->startOfDay();
    $endDate = $filters['endDate'] ?? Carbon::now()->endOfDay();
    $status = $filters['status'] ?? null;
    
    // Base query
    $query = Campagne::query()
        ->whereBetween('created_at', [$startDate, $endDate]);
        
    // Apply status filter if provided
    if ($status) {
        $query->where('status', $status);
    }
    
    // Get campaigns with their type
    $campaigns = $query->with('type')->get();
    
    // Format data for the report
    $data = [];
    $totalRecipients = 0;
    $totalSent = 0;
    $totalFailed = 0;
    
    foreach ($campaigns as $campaign) {
        // Get counts directly from the database for better performance
        $recipients = CampagneContact::where('campagne_id', $campaign->id)->count();
        $sent = CampagneContact::where('campagne_id', $campaign->id)
            ->where('status', 'sent')
            ->count();
        $failed = CampagneContact::where('campagne_id', $campaign->id)
            ->where('status', 'failed')
            ->count();
            
        // Calculate success rate
        $successRate = $recipients > 0 ? round(($sent / $recipients) * 100, 2) : 0;
        
        // Add to totals
        $totalRecipients += $recipients;
        $totalSent += $sent;
        $totalFailed += $failed;
        
        // Add to data array
        $data[] = [
            'id' => $campaign->id,
            'name' => $campaign->name,
            'type' => $campaign->type ? $campaign->type->name : 'N/A',
            'status' => $campaign->status,
            'created_at' => $campaign->created_at->format('Y-m-d H:i'),
            'scheduled_at' => $campaign->scheduled_at ? $campaign->scheduled_at->format('Y-m-d H:i') : 'N/A',
            'total_recipients' => $recipients,
            'sent_count' => $sent,
            'failed_count' => $failed,
            'success_rate' => $successRate
        ];
    }
    
    // Calculate overall success rate
    $overallSuccessRate = $totalRecipients > 0 ? round(($totalSent / $totalRecipients) * 100, 2) : 0;
    
    // Prepare stats for report
    $stats = [
        'totalCampaigns' => count($campaigns),
        'totalRecipients' => $totalRecipients,
        'totalSent' => $totalSent,
        'totalFailed' => $totalFailed,
        'overallSuccessRate' => $overallSuccessRate
    ];
    
    // Prepare report metadata
    $meta = [
        'dateRange' => [
            'startDate' => $startDate->format('Y-m-d'),
            'endDate' => $endDate->format('Y-m-d')
        ],
        'status' => $status,
        'generatedAt' => Carbon::now()->format('Y-m-d H:i:s')
    ];
    
    return [
        'meta' => $meta,
        'stats' => $stats,
        'data' => $data
    ];
}

/**
 * Generate Contact Report
 * 
 * @param array $filters
 * @return array
 */
public function generateContactReport(array $filters = []): array
{
    // Set default values for filters
    $startDate = $filters['startDate'] ?? Carbon::now()->subDays(30)->startOfDay();
    $endDate = $filters['endDate'] ?? Carbon::now()->endOfDay();
    $groupId = $filters['group_id'] ?? null;
    
    // Base query
    $query = Contact::query()
        ->whereBetween('created_at', [$startDate, $endDate]);
        
    // Apply group filter if provided
    if ($groupId) {
        $query->whereHas('groups', function ($q) use ($groupId) {
            $q->where('group_id', $groupId);
        });
    }
    
    // Get contacts
    $contacts = $query->get();
    
    // Format data for the report
    $data = [];
    
    foreach ($contacts as $contact) {
        // Get message counts
        $campaignMessages = CampagneContact::where('contact_id', $contact->id)->count();
        $sentCampaignMessages = CampagneContact::where('contact_id', $contact->id)
            ->where('status', 'sent')
            ->count();
            
        $instantMessages = DB::table('instant_sms_contacts')
            ->join('instant_sms', 'instant_sms_contacts.instant_sms_id', '=', 'instant_sms.id')
            ->where('instant_sms_contacts.contact_id', $contact->id)
            ->count();
            
        $sentInstantMessages = DB::table('instant_sms_contacts')
            ->join('instant_sms', 'instant_sms_contacts.instant_sms_id', '=', 'instant_sms.id')
            ->where('instant_sms_contacts.contact_id', $contact->id)
            ->where('instant_sms.status', 'sent')
            ->count();
        
        // Get blacklist status
        $isBlacklisted = Blacklist::where('phone_number', $contact->phone_number)
            ->where('block_all_campaigns', true)
            ->exists();
            
        // Get contact groups
        $groups = $contact->groups->pluck('name')->toArray();
        
        // Add to data array
        $data[] = [
            'id' => $contact->id,
            'full_name' => $contact->full_name,
            'phone_number' => $contact->phone_number,
            'email' => $contact->email ?? 'N/A',
            'created_at' => $contact->created_at->format('Y-m-d H:i'),
            'groups' => implode(', ', $groups),
            'is_blacklisted' => $isBlacklisted,
            'campaign_messages' => $campaignMessages,
            'sent_campaign_messages' => $sentCampaignMessages,
            'instant_messages' => $instantMessages,
            'sent_instant_messages' => $sentInstantMessages,
            'total_messages' => $campaignMessages + $instantMessages,
            'total_sent' => $sentCampaignMessages + $sentInstantMessages,
            'delivery_rate' => ($campaignMessages + $instantMessages) > 0 
                ? round((($sentCampaignMessages + $sentInstantMessages) / ($campaignMessages + $instantMessages)) * 100, 2) 
                : 0
        ];
    }
    
    // Prepare stats for report
    $stats = [
        'totalContacts' => count($contacts),
        'blacklistedContacts' => $contacts->filter(function ($contact) {
            return Blacklist::where('phone_number', $contact->phone_number)
                ->where('block_all_campaigns', true)
                ->exists();
        })->count(),
        'totalGroups' => $groupId ? 1 : ContactGroup::count(),
        'selectedGroup' => $groupId ? ContactGroup::find($groupId)->name : 'All Groups'
    ];
    
    // Prepare report metadata
    $meta = [
        'dateRange' => [
            'startDate' => $startDate->format('Y-m-d'),
            'endDate' => $endDate->format('Y-m-d')
        ],
        'group_id' => $groupId,
        'generatedAt' => Carbon::now()->format('Y-m-d H:i:s')
    ];
    
    return [
        'meta' => $meta,
        'stats' => $stats,
        'data' => $data
    ];
}

/**
 * Export campaign report as CSV
 * 
 * @param array $filters
 * @return string
 */
public function exportCampaignReportCSV(array $filters = []): string
{
    // Get report data
    $reportData = $this->generateCampaignReport($filters);
    
    // Create a temporary spreadsheet
    $spreadsheet = new Spreadsheet();
    $sheet = $spreadsheet->getActiveSheet();
    
    // Set headers
    $sheet->setCellValue('A1', 'Campaign Report');
    $sheet->setCellValue('A2', 'Date Range: ' . $reportData['meta']['dateRange']['startDate'] . ' to ' . $reportData['meta']['dateRange']['endDate']);
    $sheet->setCellValue('A3', 'Status: ' . ($reportData['meta']['status'] ? $reportData['meta']['status'] : 'All'));
    $sheet->setCellValue('A4', 'Generated At: ' . $reportData['meta']['generatedAt']);
    
    // Add summary stats
    $sheet->setCellValue('A6', 'Total Campaigns:');
    $sheet->setCellValue('B6', $reportData['stats']['totalCampaigns']);
    $sheet->setCellValue('A7', 'Total Recipients:');
    $sheet->setCellValue('B7', $reportData['stats']['totalRecipients']);
    $sheet->setCellValue('A8', 'Total Sent:');
    $sheet->setCellValue('B8', $reportData['stats']['totalSent']);
    $sheet->setCellValue('A9', 'Total Failed:');
    $sheet->setCellValue('B9', $reportData['stats']['totalFailed']);
    $sheet->setCellValue('A10', 'Overall Success Rate:');
    $sheet->setCellValue('B10', $reportData['stats']['overallSuccessRate'] . '%');
    
    // Table headers (row 12)
    $sheet->setCellValue('A12', 'ID');
    $sheet->setCellValue('B12', 'Name');
    $sheet->setCellValue('C12', 'Type');
    $sheet->setCellValue('D12', 'Status');
    $sheet->setCellValue('E12', 'Created At');
    $sheet->setCellValue('F12', 'Scheduled At');
    $sheet->setCellValue('G12', 'Recipients');
    $sheet->setCellValue('H12', 'Sent');
    $sheet->setCellValue('I12', 'Failed');
    $sheet->setCellValue('J12', 'Success Rate (%)');
    
    // Add data rows
    $row = 13;
    foreach ($reportData['data'] as $campaign) {
        $sheet->setCellValue('A' . $row, $campaign['id']);
        $sheet->setCellValue('B' . $row, $campaign['name']);
        $sheet->setCellValue('C' . $row, $campaign['type']);
        $sheet->setCellValue('D' . $row, $campaign['status']);
        $sheet->setCellValue('E' . $row, $campaign['created_at']);
        $sheet->setCellValue('F' . $row, $campaign['scheduled_at']);
        $sheet->setCellValue('G' . $row, $campaign['total_recipients']);
        $sheet->setCellValue('H' . $row, $campaign['sent_count']);
        $sheet->setCellValue('I' . $row, $campaign['failed_count']);
        $sheet->setCellValue('J' . $row, $campaign['success_rate']);
        $row++;
    }
    
    // Create temporary file
    $tempFile = tempnam(sys_get_temp_dir(), 'campaign_report_');
    
    // Save as CSV
    $writer = new Csv($spreadsheet);
    $writer->save($tempFile);
    
    // Read file content
    $content = file_get_contents($tempFile);
    
    // Remove temp file
    @unlink($tempFile);
    
    return $content;
}

/**
 * Export campaign report as XLSX
 * 
 * @param array $filters
 * @return string
 */
public function exportCampaignReportXLSX(array $filters = []): string
{
    // Get report data
    $reportData = $this->generateCampaignReport($filters);
    
    // Create spreadsheet
    $spreadsheet = new Spreadsheet();
    $sheet = $spreadsheet->getActiveSheet();
    $sheet->setTitle('Campaign Report');
    
    // Style for headers
    $headerStyle = [
        'font' => [
            'bold' => true,
            'size' => 12,
            'color' => ['rgb' => '000000'],
        ],
        'fill' => [
            'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
            'startColor' => ['rgb' => 'E9ECEF'],
        ],
    ];
    
    // Set headers
    $sheet->setCellValue('A1', 'Campaign Report');
    $sheet->setCellValue('A2', 'Date Range: ' . $reportData['meta']['dateRange']['startDate'] . ' to ' . $reportData['meta']['dateRange']['endDate']);
    $sheet->setCellValue('A3', 'Status: ' . ($reportData['meta']['status'] ? $reportData['meta']['status'] : 'All'));
    $sheet->setCellValue('A4', 'Generated At: ' . $reportData['meta']['generatedAt']);
    
    // Add summary stats
    $sheet->setCellValue('A6', 'Total Campaigns:');
    $sheet->setCellValue('B6', $reportData['stats']['totalCampaigns']);
    $sheet->setCellValue('A7', 'Total Recipients:');
    $sheet->setCellValue('B7', $reportData['stats']['totalRecipients']);
    $sheet->setCellValue('A8', 'Total Sent:');
    $sheet->setCellValue('B8', $reportData['stats']['totalSent']);
    $sheet->setCellValue('A9', 'Total Failed:');
    $sheet->setCellValue('B9', $reportData['stats']['totalFailed']);
    $sheet->setCellValue('A10', 'Overall Success Rate:');
    $sheet->setCellValue('B10', $reportData['stats']['overallSuccessRate'] . '%');
    
    // Table headers (row 12)
    $sheet->setCellValue('A12', 'ID');
    $sheet->setCellValue('B12', 'Name');
    $sheet->setCellValue('C12', 'Type');
    $sheet->setCellValue('D12', 'Status');
    $sheet->setCellValue('E12', 'Created At');
    $sheet->setCellValue('F12', 'Scheduled At');
    $sheet->setCellValue('G12', 'Recipients');
    $sheet->setCellValue('H12', 'Sent');
    $sheet->setCellValue('I12', 'Failed');
    $sheet->setCellValue('J12', 'Success Rate (%)');
    
    // Apply header style
    $sheet->getStyle('A12:J12')->applyFromArray($headerStyle);
    
    // Add data rows
    $row = 13;
    foreach ($reportData['data'] as $campaign) {
        $sheet->setCellValue('A' . $row, $campaign['id']);
        $sheet->setCellValue('B' . $row, $campaign['name']);
        $sheet->setCellValue('C' . $row, $campaign['type']);
        $sheet->setCellValue('D' . $row, $campaign['status']);
        $sheet->setCellValue('E' . $row, $campaign['created_at']);
        $sheet->setCellValue('F' . $row, $campaign['scheduled_at']);
        $sheet->setCellValue('G' . $row, $campaign['total_recipients']);
        $sheet->setCellValue('H' . $row, $campaign['sent_count']);
        $sheet->setCellValue('I' . $row, $campaign['failed_count']);
        $sheet->setCellValue('J' . $row, $campaign['success_rate']);
        
        // Color coding for status
        if ($campaign['status'] === 'active' || $campaign['status'] === 'sent') {
            $sheet->getStyle('D' . $row)->getFill()
                ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
                ->getStartColor()->setRGB('D1FAE5');
        } elseif ($campaign['status'] === 'failed') {
            $sheet->getStyle('D' . $row)->getFill()
                ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
                ->getStartColor()->setRGB('FEE2E2');
        }
        
        $row++;
    }
    
    // Auto-size columns
    foreach (range('A', 'J') as $col) {
        $sheet->getColumnDimension($col)->setAutoSize(true);
    }
    
    // Create temporary file
    $tempFile = tempnam(sys_get_temp_dir(), 'campaign_report_');
    
    // Save as XLSX
    $writer = new Xlsx($spreadsheet);
    $writer->save($tempFile);
    
    // Read file content
    $content = file_get_contents($tempFile);
    
    // Remove temp file
    @unlink($tempFile);
    
    return $content;
}

/**
 * Export contact report as CSV
 * 
 * @param array $filters
 * @return string
 */
public function exportContactReportCSV(array $filters = []): string
{
    // Get report data
    $reportData = $this->generateContactReport($filters);
    
    // Create a temporary spreadsheet
    $spreadsheet = new Spreadsheet();
    $sheet = $spreadsheet->getActiveSheet();
    
    // Set headers
    $sheet->setCellValue('A1', 'Contact Report');
    $sheet->setCellValue('A2', 'Date Range: ' . $reportData['meta']['dateRange']['startDate'] . ' to ' . $reportData['meta']['dateRange']['endDate']);
    $sheet->setCellValue('A3', 'Group: ' . $reportData['stats']['selectedGroup']);
    $sheet->setCellValue('A4', 'Generated At: ' . $reportData['meta']['generatedAt']);
    
    // Add summary stats
    $sheet->setCellValue('A6', 'Total Contacts:');
    $sheet->setCellValue('B6', $reportData['stats']['totalContacts']);
    $sheet->setCellValue('A7', 'Blacklisted Contacts:');
    $sheet->setCellValue('B7', $reportData['stats']['blacklistedContacts']);
    $sheet->setCellValue('A8', 'Total Groups:');
    $sheet->setCellValue('B8', $reportData['stats']['totalGroups']);
    
    // Table headers (row 12)
    $sheet->setCellValue('A12', 'ID');
    $sheet->setCellValue('B12', 'Full Name');
    $sheet->setCellValue('C12', 'Phone Number');
    $sheet->setCellValue('D12', 'Email');
    $sheet->setCellValue('E12', 'Created At');
    $sheet->setCellValue('F12', 'Groups');
    $sheet->setCellValue('G12', 'Blacklisted');
    $sheet->setCellValue('H12', 'Total Messages');
    $sheet->setCellValue('I12', 'Sent Messages');
    $sheet->setCellValue('J12', 'Delivery Rate (%)');
    
    // Add data rows
    $row = 13;
    foreach ($reportData['data'] as $contact) {
        $sheet->setCellValue('A' . $row, $contact['id']);
        $sheet->setCellValue('B' . $row, $contact['full_name']);
        $sheet->setCellValue('C' . $row, $contact['phone_number']);
        $sheet->setCellValue('D' . $row, $contact['email']);
        $sheet->setCellValue('E' . $row, $contact['created_at']);
        $sheet->setCellValue('F' . $row, $contact['groups']);
        $sheet->setCellValue('G' . $row, $contact['is_blacklisted'] ? 'Yes' : 'No');
        $sheet->setCellValue('H' . $row, $contact['total_messages']);
        $sheet->setCellValue('I' . $row, $contact['total_sent']);
        $sheet->setCellValue('J' . $row, $contact['delivery_rate']);
        $row++;
    }
    
    // Create temporary file
    $tempFile = tempnam(sys_get_temp_dir(), 'contact_report_');
    
    // Save as CSV
    $writer = new Csv($spreadsheet);
    $writer->save($tempFile);
    
    // Read file content
    $content = file_get_contents($tempFile);
    
    // Remove temp file
    @unlink($tempFile);
    
    return $content;
}

/**
 * Export contact report as XLSX
 * 
 * @param array $filters
 * @return string
 */
public function exportContactReportXLSX(array $filters = []): string
{
    // Get report data
    $reportData = $this->generateContactReport($filters);
    
    // Create spreadsheet
    $spreadsheet = new Spreadsheet();
    $sheet = $spreadsheet->getActiveSheet();
    $sheet->setTitle('Contact Report');
    
    // Style for headers
    $headerStyle = [
        'font' => [
            'bold' => true,
            'size' => 12,
            'color' => ['rgb' => '000000'],
        ],
        'fill' => [
            'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
            'startColor' => ['rgb' => 'E9ECEF'],
        ],
    ];
    
    // Set headers
    $sheet->setCellValue('A1', 'Contact Report');
    $sheet->setCellValue('A2', 'Date Range: ' . $reportData['meta']['dateRange']['startDate'] . ' to ' . $reportData['meta']['dateRange']['endDate']);
    $sheet->setCellValue('A3', 'Group: ' . $reportData['stats']['selectedGroup']);
    $sheet->setCellValue('A4', 'Generated At: ' . $reportData['meta']['generatedAt']);
    
    // Add summary stats
    $sheet->setCellValue('A6', 'Total Contacts:');
    $sheet->setCellValue('B6', $reportData['stats']['totalContacts']);
    $sheet->setCellValue('A7', 'Blacklisted Contacts:');
    $sheet->setCellValue('B7', $reportData['stats']['blacklistedContacts']);
    $sheet->setCellValue('A8', 'Total Groups:');
    $sheet->setCellValue('B8', $reportData['stats']['totalGroups']);
    
    // Table headers (row 12)
    $sheet->setCellValue('A12', 'ID');
    $sheet->setCellValue('B12', 'Full Name');
    $sheet->setCellValue('C12', 'Phone Number');
    $sheet->setCellValue('D12', 'Email');
    $sheet->setCellValue('E12', 'Created At');
    $sheet->setCellValue('F12', 'Groups');
    $sheet->setCellValue('G12', 'Blacklisted');
    $sheet->setCellValue('H12', 'Total Messages');
    $sheet->setCellValue('I12', 'Sent Messages');
    $sheet->setCellValue('J12', 'Delivery Rate (%)');
    
    // Apply header style
    $sheet->getStyle('A12:J12')->applyFromArray($headerStyle);
    
    // Add data rows
    $row = 13;
    foreach ($reportData['data'] as $contact) {
        $sheet->setCellValue('A' . $row, $contact['id']);
        $sheet->setCellValue('B' . $row, $contact['full_name']);
        $sheet->setCellValue('C' . $row, $contact['phone_number']);
        $sheet->setCellValue('D' . $row, $contact['email']);
        $sheet->setCellValue('E' . $row, $contact['created_at']);
        $sheet->setCellValue('F' . $row, $contact['groups']);
        $sheet->setCellValue('G' . $row, $contact['is_blacklisted'] ? 'Yes' : 'No');
        $sheet->setCellValue('H' . $row, $contact['total_messages']);
        $sheet->setCellValue('I' . $row, $contact['total_sent']);
        $sheet->setCellValue('J' . $row, $contact['delivery_rate']);
        
        // Color coding for blacklisted status
        if ($contact['is_blacklisted']) {
            $sheet->getStyle('G' . $row)->getFill()
                ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
                ->getStartColor()->setRGB('FEE2E2');
        }
        
        $row++;
    }
    
    // Auto-size columns
    foreach (range('A', 'J') as $col) {
        $sheet->getColumnDimension($col)->setAutoSize(true);
    }
    
    // Create temporary file
    $tempFile = tempnam(sys_get_temp_dir(), 'contact_report_');
    
    // Save as XLSX
    $writer = new Xlsx($spreadsheet);
    $writer->save($tempFile);
    
    // Read file content
    $content = file_get_contents($tempFile);
    
    // Remove temp file
    @unlink($tempFile);
    
    return $content;
}
}