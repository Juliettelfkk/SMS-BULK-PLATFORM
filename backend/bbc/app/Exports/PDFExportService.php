<?php

namespace App\Exports;

use Illuminate\Support\Facades\View;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\ContactGroup;
use Carbon\Carbon;

class PDFExportService
{
    /**
     * Generate PDF for campaign report
     *
     * @param array $data Campaign report data
     * @param array $filters Optional filters for the report
     * @return string PDF content as a string
     */
    public function generateCampaignReportPDF(array $data, array $filters = []): string
    {
        // Prepare date range text
        $dateRangeText = $this->prepareDateRangeText($filters);
        
        // Prepare status filter text
        $statusText = !empty($filters['status']) 
            ? "Status: " . ucfirst($filters['status']) 
            : "All Statuses";
        
        // Prepare additional statistics
        $stats = $this->prepareCampaignReportStats($data);
        
        // Render the PDF view with data
        $html = View::make('exports.campaign_report_pdf', [
            'data' => $data,
            'dateRangeText' => $dateRangeText,
            'statusText' => $statusText,
            'stats' => $stats,
            'generatedAt' => now()->format('Y-m-d H:i:s'),
        ])->render();
        
        // Generate PDF
        return $this->generatePDF($html, 'Campaign Performance Report');
    }
    
    /**
     * Generate PDF for contact report
     *
     * @param array $data Contact report data
     * @param array $filters Optional filters for the report
     * @return string PDF content as a string
     */
    public function generateContactReportPDF(array $data, array $filters = []): string
    {
        // Prepare date range text
        $dateRangeText = $this->prepareDateRangeText($filters);
        
        // Prepare group filter text
        $groupText = $this->prepareGroupFilterText($filters);
        
        // Prepare additional statistics
        $stats = $this->prepareContactReportStats($data);
        
        // Render the PDF view with data
        $html = View::make('exports.contact_report_pdf', [
            'data' => $data,
            'dateRangeText' => $dateRangeText,
            'groupText' => $groupText,
            'stats' => $stats,
            'generatedAt' => now()->format('Y-m-d H:i:s'),
        ])->render();
        
        // Generate PDF
        return $this->generatePDF($html, 'Contacts Report');
    }
    
    /**
     * Generate PDF for message report (both campaign and instant messages)
     *
     * @param array $reportData Message report data containing 'data' and 'stats'
     * @return string PDF content as a string
     */
    public function generateMessageReportPDF(array $reportData): string
    {
        // Extract data and stats from the report data
        $data = $reportData['data'] ?? [];
        $stats = $reportData['stats'] ?? [];
        
        // Get filter information
        $dateRangeText = $reportData['dateRangeText'] ?? 'All Time';
        $messageTypeText = $reportData['messageTypeText'] ?? 'All Messages';
        
        // Render the PDF view with data
        $html = View::make('exports.message_report_pdf', [
            'data' => $data,
            'stats' => $stats,
            'dateRangeText' => $dateRangeText,
            'messageTypeText' => $messageTypeText,
            'generatedAt' => now()->format('Y-m-d H:i:s'),
        ])->render();
        
        // Generate PDF
        return $this->generatePDF($html, 'Message Delivery Report');
    }
    
    /**
     * Prepare date range text from filters
     *
     * @param array $filters
     * @return string
     */
    private function prepareDateRangeText(array $filters): string
    {
        // Default to 'All Time'
        $dateRangeText = 'All Time';
        
        // Check for start and end dates
        if (!empty($filters['startDate']) || !empty($filters['endDate'])) {
            $from = !empty($filters['startDate']) 
                ? Carbon::parse($filters['startDate'])->format('Y-m-d') 
                : 'Beginning';
            
            $to = !empty($filters['endDate']) 
                ? Carbon::parse($filters['endDate'])->format('Y-m-d') 
                : 'Present';
            
            $dateRangeText = "Date Range: {$from} to {$to}";
        }
        
        return $dateRangeText;
    }
    
    /**
     * Prepare group filter text
     *
     * @param array $filters
     * @return string
     */
    private function prepareGroupFilterText(array $filters): string
    {
        $groupText = '';
        
        if (!empty($filters['group_id'])) {
            try {
                $group = ContactGroup::findOrFail($filters['group_id']);
                $groupText = "Group: {$group->name}";
            } catch (\Exception $e) {
                $groupText = "Group: #{$filters['group_id']}";
            }
        }
        
        return $groupText;
    }
    
    /**
     * Prepare campaign report statistics
     *
     * @param array $data
     * @return array
     */
    private function prepareCampaignReportStats(array $data): array
    {
        $totalCampaigns = count($data);
        $totalRecipients = array_sum(array_column($data, 'total_recipients'));
        $totalSent = array_sum(array_column($data, 'sent_count'));
        $totalFailed = array_sum(array_column($data, 'failed_count'));
        
        $overallSuccessRate = $totalRecipients > 0 
            ? round(($totalSent / $totalRecipients) * 100, 2) 
            : 0;
        
        return [
            'totalCampaigns' => $totalCampaigns,
            'totalRecipients' => $totalRecipients,
            'totalSent' => $totalSent,
            'totalFailed' => $totalFailed,
            'overallSuccessRate' => $overallSuccessRate,
        ];
    }
    
    /**
     * Prepare contact report statistics
     *
     * @param array $data
     * @return array
     */
    private function prepareContactReportStats(array $data): array
    {
        $totalContacts = count($data);
        $totalCampaigns = array_sum(array_column($data, 'campaign_count'));
        
        return [
            'totalContacts' => $totalContacts,
            'totalCampaigns' => $totalCampaigns,
        ];
    }
    
    /**
     * Generate PDF from HTML content
     *
     * @param string $html HTML content
     * @param string $title PDF title
     * @return string PDF content as a string
     */
    private function generatePDF(string $html, string $title): string
    {
        // Generate PDF
        $pdf = PDF::loadHTML($html);
        
        // Set paper size and orientation
        $pdf->setPaper('a4', 'landscape');
        
        // Set PDF metadata
        $pdf->setOption('title', $title);
        
        // Return PDF content as string
        return $pdf->output();
    }
}