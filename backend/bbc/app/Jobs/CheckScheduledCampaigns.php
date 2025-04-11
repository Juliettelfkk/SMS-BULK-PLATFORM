<?php

namespace App\Jobs;

use App\Models\Campagne;
use App\Services\Campagne\CampagneService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Cron\CronExpression;

class CheckScheduledCampaigns implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Execute the job.
     */
    public function handle(CampagneService $campagneService): void
    {
        // Log timezone information for debugging
        $currentTime = now();
        Log::info('Checking for scheduled campaigns...', [
            'current_time' => $currentTime->toDateTimeString(),
            'timezone' => config('app.timezone'),
        ]);
        
        $this->processOneTimeCampaigns($campagneService);
        $this->processRecurringCampaigns($campagneService);
    }

    /**
     * Process one-time scheduled campaigns
     */
    private function processOneTimeCampaigns(CampagneService $campagneService): void
    {
        $now = now();
        
        // First, let's check all active campaigns with date scheduling
        $allCampaigns = Campagne::where('status', 'active')
            ->where('schedule_type', 'date')
            ->whereNotNull('scheduled_at')
            ->get();
            
        Log::info('All active date-scheduled campaigns:', [
            'count' => $allCampaigns->count(),
            'campaigns' => $allCampaigns->map(function ($campaign) use ($now) {
                return [
                    'id' => $campaign->id,
                    'name' => $campaign->name,
                    'scheduled_at' => $campaign->scheduled_at,
                    'sent_at' => $campaign->sent_at,
                    'is_in_past' => Carbon::parse($campaign->scheduled_at)->lte($now),
                    'difference_in_minutes' => Carbon::parse($campaign->scheduled_at)->diffInMinutes($now, false)
                ];
            })
        ]);
        
        // Get campaigns scheduled for a specific date/time that's in the past or now
        // AND that haven't been sent yet (sent_at is null OR sent_at is before scheduled_at)
        $campaigns = Campagne::where('status', 'active')
            ->where('schedule_type', 'date')
            ->whereNotNull('scheduled_at')
            ->where('scheduled_at', '<=', $now)
            ->where(function ($query) {
                $query->whereNull('sent_at')
                      ->orWhereRaw('sent_at < scheduled_at');
            })
            ->get();

        Log::info('Found ' . $campaigns->count() . ' one-time scheduled campaigns to process');

        foreach ($campaigns as $campaign) {
            try {
                Log::info('Processing scheduled campaign', [
                    'campaign_id' => $campaign->id,
                    'name' => $campaign->name,
                    'type' => $campaign->schedule_type
                ]);
                
                $this->processCampaign($campaign, $campagneService);
                
                // After processing, update sent_at without changing status
                // This avoids the database constraint issue
                try {
                    $campaign->sent_at = now();
                    $campaign->save(['timestamps' => true]);
                    
                    Log::info('Campaign sent_at updated successfully', [
                        'campaign_id' => $campaign->id,
                        'name' => $campaign->name,
                        'sent_at' => $campaign->sent_at
                    ]);
                } catch (\Exception $e) {
                    Log::error('Error updating campaign sent_at timestamp', [
                        'campaign_id' => $campaign->id,
                        'error' => $e->getMessage(),
                        'trace' => $e->getTraceAsString()
                    ]);
                }
                
            } catch (\Exception $e) {
                Log::error('Error processing scheduled campaign', [
                    'campaign_id' => $campaign->id,
                    'error' => $e->getMessage(),
                    'trace' => $e->getTraceAsString()
                ]);
            }
        }
    }

    /**
     * Process recurring campaigns based on cron expressions
     */
    private function processRecurringCampaigns(CampagneService $campagneService): void
    {
        // Get campaigns with cron schedules
        $campaigns = Campagne::where('status', 'active')
            ->where('schedule_type', 'cron')
            ->whereNotNull('cron_expression')
            ->get();

        // Log all cron-scheduled campaigns for debugging
        if ($campaigns->count() > 0) {
            Log::info('All cron-scheduled campaigns:', [
                'count' => $campaigns->count(),
                'campaigns' => $campaigns->map(function ($campaign) {
                    return [
                        'id' => $campaign->id,
                        'name' => $campaign->name,
                        'cron_expression' => $campaign->cron_expression,
                        'last_executed_at' => $campaign->last_executed_at
                    ];
                })
            ]);
        }

        $now = Carbon::now();
        $processedCount = 0;

        foreach ($campaigns as $campaign) {
            try {
                // Validate cron expression
                $cronExpression = trim($campaign->cron_expression);
                
                // Check if the cron expression is valid
                if (!$this->isValidCronExpression($cronExpression)) {
                    Log::error('Invalid cron expression format for campaign ID ' . $campaign->id, [
                        'campaign_id' => $campaign->id,
                        'cron' => $cronExpression
                    ]);
                    continue;
                }
                
                $cron = new CronExpression($cronExpression);
                
                // Check if campaign should run at this minute
                if ($cron->isDue($now->toDateTimeString())) {
                    // Check if it hasn't already run in this minute
                    $shouldRun = true;
                    
                    if ($campaign->last_executed_at) {
                        $lastRun = Carbon::parse($campaign->last_executed_at);
                        // If it was executed less than 1 minute ago, skip
                        if ($lastRun->diffInMinutes($now) < 1) {
                            Log::info('Skipping recently executed recurring campaign', [
                                'campaign_id' => $campaign->id,
                                'name' => $campaign->name,
                                'last_run' => $lastRun->toDateTimeString(),
                                'now' => $now->toDateTimeString(),
                                'diff_in_seconds' => $lastRun->diffInSeconds($now)
                            ]);
                            $shouldRun = false;
                        }
                    }
                    
                    if ($shouldRun) {
                        $this->processCampaign($campaign, $campagneService);
                        $processedCount++;
                        
                        // For recurring campaigns, we keep them active but log the execution
                        try {
                            $campaign->last_executed_at = now();
                            $campaign->save(['timestamps' => true]);
                            
                            Log::info('Recurring campaign executed', [
                                'campaign_id' => $campaign->id,
                                'name' => $campaign->name,
                                'next_run' => $cron->getNextRunDate()->format('Y-m-d H:i:s')
                            ]);
                        } catch (\Exception $e) {
                            Log::error('Error updating campaign last_executed_at', [
                                'campaign_id' => $campaign->id,
                                'error' => $e->getMessage()
                            ]);
                        }
                    }
                }
            } catch (\Exception $e) {
                Log::error('Error processing cron campaign ID ' . $campaign->id, [
                    'campaign_id' => $campaign->id,
                    'cron' => $campaign->cron_expression,
                    'error' => $e->getMessage(),
                    'trace' => $e->getTraceAsString()
                ]);
            }
        }

        Log::info('Processed ' . $processedCount . ' recurring campaigns out of ' . $campaigns->count() . ' active with cron schedules');
    }

    /**
     * Process an individual campaign
     */
    private function processCampaign(Campagne $campaign, CampagneService $campagneService): void
    {
        try {
            Log::info('Processing campaign #' . $campaign->id, [
                'name' => $campaign->name,
                'status' => $campaign->status
            ]);

            $result = $campagneService->processCampaign($campaign);

            if (!$result['success']) {
                Log::error('Failed to process scheduled campaign', [
                    'campaign_id' => $campaign->id,
                    'error' => $result['error'] ?? 'Unknown error'
                ]);
            } else {
                Log::info('Successfully processed scheduled campaign', [
                    'campaign_id' => $campaign->id,
                    'sent' => $result['sent'] ?? 0,
                    'failed' => $result['failed'] ?? 0
                ]);
            }
        } catch (\Exception $e) {
            Log::error('Exception while processing scheduled campaign', [
                'campaign_id' => $campaign->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
        }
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
            new CronExpression($expression);
            return true;
        } catch (\Exception $e) {
            return false;
        }
    }
}