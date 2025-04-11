<?php

namespace App\Console\Commands;

use App\Models\Campagne;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class FixCampaignData extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'campaigns:fix-data {campaign_id?}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Fix campaign data issues, particularly malformed cron expressions';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $campaignId = $this->argument('campaign_id');
        
        if ($campaignId) {
            $campaign = Campagne::find($campaignId);
            
            if (!$campaign) {
                $this->error("Campaign with ID {$campaignId} not found.");
                return 1;
            }
            
            $this->fixCampaign($campaign);
        } else {
            // Fix all campaigns with issues
            $this->info("Checking all campaigns for data issues...");
            
            $campaigns = Campagne::all();
            $fixedCount = 0;
            
            foreach ($campaigns as $campaign) {
                if ($this->fixCampaign($campaign)) {
                    $fixedCount++;
                }
            }
            
            $this->info("Fixed {$fixedCount} campaigns out of {$campaigns->count()}.");
        }
        
        return 0;
    }
    
    /**
     * Fix issues with a specific campaign
     * 
     * @param Campagne $campaign
     * @return bool True if changes were made
     */
    private function fixCampaign(Campagne $campaign): bool
    {
        $changes = [];
        
        // Check if schedule_type is 'date' but there's a cron expression
        if ($campaign->schedule_type === 'date' && !empty($campaign->cron_expression)) {
            $changes['cron_expression'] = null;
            $this->line("Campaign #{$campaign->id}: Clearing invalid cron expression for date-based campaign");
        }
        
        // Check if schedule_type is 'cron' but cron expression is invalid
        if ($campaign->schedule_type === 'cron' && !empty($campaign->cron_expression)) {
            $cronExpression = trim($campaign->cron_expression);
            
            if (!$this->isValidCronExpression($cronExpression)) {
                // Default to a daily execution at midnight
                $changes['cron_expression'] = '0 0 * * *';
                $this->line("Campaign #{$campaign->id}: Fixing invalid cron expression");
            }
        }
        
        // Check if status is active but sent_at is populated
        if ($campaign->status === 'active' && !empty($campaign->sent_at)) {
            // If scheduled_at is in the future, keep active but clear sent_at
            if (!empty($campaign->scheduled_at) && 
                $campaign->schedule_type === 'date' && 
                strtotime($campaign->scheduled_at) > time()) {
                
                $changes['sent_at'] = null;
                $this->line("Campaign #{$campaign->id}: Clearing sent_at for future campaign");
            }
            // Otherwise, mark as sent
            else if ($campaign->schedule_type === 'date') {
                $changes['status'] = 'sent';
                $this->line("Campaign #{$campaign->id}: Marking already sent campaign as 'sent'");
            }
        }
        
        // Apply changes if any
        if (!empty($changes)) {
            $campaign->update($changes);
            $this->info("Fixed campaign #{$campaign->id}: {$campaign->name}");
            return true;
        }
        
        return false;
    }
    
    /**
     * Validate if a cron expression is properly formatted
     */
    private function isValidCronExpression(string $expression): bool
    {
        try {
            // Clean up expression
            $expression = trim($expression);
            
            // Basic format check (5 or 6 segments)
            $segments = preg_split('/\s+/', $expression);
            if (count($segments) < 5 || count($segments) > 6) {
                return false;
            }
            
            // Try to create a CronExpression instance
            new \Cron\CronExpression($expression);
            return true;
        } catch (\Exception $e) {
            return false;
        }
    }
}