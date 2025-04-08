<?php

namespace App\Console\Commands;

use App\Models\Campagne;
use App\Services\Campagne\CampaignProcessorService;
use Carbon\Carbon;
use Cron\CronExpression;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ProcessScheduledCampaigns extends Command
{
    protected $signature = 'campaigns:process {--debug : Output detailed debug information}';
    protected $description = 'Process scheduled campaigns that are due for execution';

    protected $campaignProcessor;

    public function __construct(CampaignProcessorService $campaignProcessor)
    {
        parent::__construct();
        $this->campaignProcessor = $campaignProcessor;
    }

    public function handle()
    {
        $debug = $this->option('debug');
        
        if ($debug) {
            $this->info('Starting scheduled campaign processing...');
        }
        
        Log::info('Campaign scheduler started');
        
        // Get active campaigns that are scheduled
        $campaigns = Campagne::where('status', 'active')
            ->where(function ($query) {
                // Get campaigns with valid scheduled_at times (in the past)
                $query->where(function ($q) {
                    $q->where('schedule_type', 'date')
                      ->where('scheduled_at', '<=', now())
                      ->whereNull('sent_at');
                })
                // OR get campaigns with cron expressions that are due
                ->orWhere(function ($q) {
                    $q->where('schedule_type', 'cron')
                      ->whereNotNull('cron_expression');
                });
            })
            ->get();
            
        if ($debug) {
            $this->info("Found {$campaigns->count()} campaigns to check.");
        }
        
        $processedCount = 0;
        
        foreach ($campaigns as $campaign) {
            $shouldRun = false;
            $reason = '';
            
            // Check if the campaign should run
            if ($campaign->schedule_type === 'date') {
                // One-time scheduled campaign
                if ($campaign->scheduled_at && $campaign->scheduled_at <= now() && !$campaign->sent_at) {
                    $shouldRun = true;
                    $reason = 'Scheduled time reached';
                }
            } elseif ($campaign->schedule_type === 'cron') {
                // Recurring campaign with cron expression
                if ($campaign->cron_expression) {
                    try {
                        $cron = new CronExpression($campaign->cron_expression);
                        $nextRun = Carbon::instance($cron->getNextRunDate(Carbon::now()->subMinute()));
                        $shouldRun = $nextRun->isPast();
                        $reason = 'Cron schedule due';
                    } catch (\Exception $e) {
                        Log::error("Invalid cron expression for campaign #{$campaign->id}: " . $e->getMessage());
                        if ($debug) {
                            $this->error("Invalid cron expression for campaign #{$campaign->id}: " . $e->getMessage());
                        }
                    }
                }
            }
            
            if ($shouldRun) {
                if ($debug) {
                    $this->info("Processing campaign #{$campaign->id}: {$campaign->name} ({$reason})");
                }
                
                try {
                    // Process the campaign using the CampaignProcessorService
                    $result = $this->campaignProcessor->process($campaign);
                    
                    if ($result['success']) {
                        $processedCount++;
                        
                        if ($debug) {
                            $this->info("  Sent to {$result['sent_count']} contacts, {$result['failed_count']} failures");
                            
                            // Display message IDs if available
                            if (!empty($result['message_ids'])) {
                                $this->info("  Message IDs: " . implode(', ', array_values($result['message_ids'])));
                            }
                        }
                        
                        // Update the sent_at timestamp for one-time campaigns
                        if ($campaign->schedule_type === 'date') {
                            $campaign->sent_at = now();
                            $campaign->save();
                        }
                        
                        Log::info("Campaign #{$campaign->id} processed", [
                            'name' => $campaign->name,
                            'sent' => $result['sent_count'],
                            'failed' => $result['failed_count']
                        ]);
                    } else {
                        if ($debug) {
                        }
                        
                        Log::error("Failed to process campaign #{$campaign->id}", [
                            'error' => $result['error'] ?? 'Unknown error'
                        ]);
                    }
                } catch (\Exception $e) {
                    if ($debug) {
                        $this->error("  Exception processing campaign: {$e->getMessage()}");
                    }
                    
                    Log::error("Exception processing campaign #{$campaign->id}", [
                        'error' => $e->getMessage(),
                        'trace' => $e->getTraceAsString()
                    ]);
                }
            } else if ($debug && $campaign->schedule_type === 'cron') {
                // For cron campaigns, show when they'll next run
                try {
                    $cron = new CronExpression($campaign->cron_expression);
                    $nextRun = Carbon::instance($cron->getNextRunDate());
                    $this->info("Campaign #{$campaign->id}: Next run at {$nextRun->format('Y-m-d H:i:s')}");
                } catch (\Exception $e) {
                    // Already logged above
                }
            }
        }
        
        if ($debug) {
            $this->info("Finished processing campaigns. Processed {$processedCount} campaigns.");
        }
        
        Log::info('Campaign scheduler finished', [
            'processed_count' => $processedCount
        ]);
        
        return 0;
    }
}