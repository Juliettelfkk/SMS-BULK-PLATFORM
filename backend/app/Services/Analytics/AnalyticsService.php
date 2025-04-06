<?php

namespace App\Services\Analytics;

use App\Models\Campagne;
use App\Models\Contact;
use App\Models\ContactGroup;
use App\Models\Template;
use App\Models\Blacklist;
use App\Models\InstantSMS;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class AnalyticsService
{
    /**
     * Get campaign statistics
     */
    public function getCampaignStats(): array
    {
        return [
            'totalCampaigns' => Campagne::count(),
            'activeCampaigns' => Campagne::where('status', 'active')->count(),
            'sentMessages' => DB::table('campagne_contacts')->where('status', 'sent')->count(),
            'deliveryRate' => $this->calculateDeliveryRate(),
            'campaignsByStatus' => $this->getCampaignsByStatus(),
            'monthlyCampaigns' => $this->getMonthlyCampaigns()
        ];
    }

    /**
     * Get contact statistics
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
            'blacklistedContacts' => Blacklist::where('block_all_campaigns', true)->count()
        ];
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
     * Calculate delivery rate
     */
    private function calculateDeliveryRate(): float
    {
        $total = DB::table('campagne_contacts')->count();
        $sent = DB::table('campagne_contacts')->where('status', 'sent')->count();
        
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
     * Get monthly campaign count for the last 6 months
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
     * Get template usage statistics
     */
    private function getTemplateUsage(): array
    {
        return DB::table('templates')
            ->select('templates.name', DB::raw('count(campagnes.id) as usage_count'))
            ->leftJoin('campagnes', 'templates.id', '=', 'campagnes.template_id')
            ->groupBy('templates.name')
            ->orderBy('usage_count', 'desc')
            ->take(10)
            ->get()
            ->toArray();
    }

    /**
     * Generate campaign performance report
     */
    public function generateCampaignReport(array $filters = []): array
    {
        $query = DB::table('campagnes')
            ->select(
                'campagnes.id',
                'campagnes.name',
                'campagnes.status',
                'campagnes.created_at',
                'campagnes.scheduled_at',
                DB::raw('(SELECT COUNT(*) FROM campagne_contacts WHERE campagne_contacts.campagne_id = campagnes.id) as total_recipients'),
                DB::raw('(SELECT COUNT(*) FROM campagne_contacts WHERE campagne_contacts.campagne_id = campagnes.id AND campagne_contacts.status = "sent") as sent_count'),
                DB::raw('(SELECT COUNT(*) FROM campagne_contacts WHERE campagne_contacts.campagne_id = campagnes.id AND campagne_contacts.status = "failed") as failed_count')
            );
        
        // Apply filters
        if (!empty($filters['startDate'])) {
            $query->where('campagnes.created_at', '>=', $filters['startDate']);
        }
        
        if (!empty($filters['endDate'])) {
            $query->where('campagnes.created_at', '<=', $filters['endDate'] . ' 23:59:59');
        }
        
        if (!empty($filters['status'])) {
            $query->where('campagnes.status', $filters['status']);
        }
        
        return $query->orderBy('campagnes.created_at', 'desc')
            ->get()
            ->map(function($item) {
                return [
                    'id' => $item->id,
                    'name' => $item->name,
                    'status' => $item->status,
                    'created_at' => $item->created_at,
                    'scheduled_at' => $item->scheduled_at,
                    'total_recipients' => $item->total_recipients,
                    'sent_count' => $item->sent_count,
                    'failed_count' => $item->failed_count,
                    'success_rate' => $item->total_recipients > 0 
                        ? round(($item->sent_count / $item->total_recipients) * 100, 2) 
                        : 0
                ];
            })
            ->toArray();
    }

    /**
     * Generate contact analytics report
     */
    public function generateContactReport(array $filters = []): array
    {
        $query = DB::table('contacts')
            ->select(
                'contacts.id',
                'contacts.full_name',
                'contacts.phone_number',
                'contacts.email',
                'contacts.created_at',
                DB::raw('(SELECT COUNT(DISTINCT campagne_id) FROM campagne_contacts WHERE campagne_contacts.contact_id = contacts.id) as campaign_count')
            );
        
        // Apply filters
        if (!empty($filters['startDate'])) {
            $query->where('contacts.created_at', '>=', $filters['startDate']);
        }
        
        if (!empty($filters['endDate'])) {
            $query->where('contacts.created_at', '<=', $filters['endDate'] . ' 23:59:59');
        }
        
        if (!empty($filters['group_id'])) {
            $query->join('contact_group_members', 'contacts.id', '=', 'contact_group_members.contact_id')
                ->where('contact_group_members.group_id', $filters['group_id']);
        }
        
        return $query->orderBy('contacts.created_at', 'desc')
            ->get()
            ->toArray();
    }

    /**
     * Export campaign report to CSV
     */
    public function exportCampaignReportCSV(array $filters = []): string
    {
        $data = $this->generateCampaignReport($filters);
        
        $headers = [
            'ID',
            'Name',
            'Status',
            'Created At',
            'Scheduled At',
            'Total Recipients',
            'Sent',
            'Failed',
            'Success Rate (%)'
        ];
        
        $output = fopen('php://temp', 'r+');
        fputcsv($output, $headers);
        
        foreach ($data as $row) {
            fputcsv($output, [
                $row['id'],
                $row['name'],
                $row['status'],
                $row['created_at'],
                $row['scheduled_at'],
                $row['total_recipients'],
                $row['sent_count'],
                $row['failed_count'],
                $row['success_rate']
            ]);
        }
        
        rewind($output);
        $csv = stream_get_contents($output);
        fclose($output);
        
        return $csv;
    }

    /**
     * Export contact report to CSV
     */
    public function exportContactReportCSV(array $filters = []): string
    {
        $data = $this->generateContactReport($filters);
        
        $headers = ['ID', 'Name', 'Phone Number', 'Email', 'Created At', 'Campaign Count'];
        
        $output = fopen('php://temp', 'r+');
        fputcsv($output, $headers);
        
        foreach ($data as $row) {
            fputcsv($output, [
                $row->id,
                $row->full_name,
                $row->phone_number,
                $row->email,
                $row->created_at,
                $row->campaign_count
            ]);
        }
        
        rewind($output);
        $csv = stream_get_contents($output);
        fclose($output);
        
        return $csv;
    }
}