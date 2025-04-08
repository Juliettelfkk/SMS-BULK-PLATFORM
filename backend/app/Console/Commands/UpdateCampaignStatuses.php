<?php

namespace App\Console\Commands;

use App\Models\CampagneContact;
use App\Services\SMS\SMSService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class UpdateCampaignStatuses extends Command
{
    protected $signature = 'campaigns:update-statuses 
                            {--debug : Output detailed debug information}
                            {--hours=24 : Check messages from the last N hours}';
                            
    protected $description = 'Update delivery statuses for campaign messages';

    protected $smsService;

    public function __construct(SMSService $smsService)
    {
        parent::__construct();
        $this->smsService = $smsService;
    }

    public function handle()
    {
        $debug = $this->option('debug');
        $hours = (int)$this->option('hours');
        
        if ($debug) {
            $this->info('Starting campaign message status updates...');
        }
        
        Log::info('Campaign status update job started', [
            'hours' => $hours
        ]);
        
        // Get unresolved campaign messages (pending status)
        $messages = CampagneContact::where('created_at', '>=', now()->subHours($hours))
            ->where('status', 'pending')
            ->whereNotNull('provider_message_id')
            ->get();
            
        if ($debug) {
            $this->info("Found {$messages->count()} campaign messages to check.");
        }
        
        if ($messages->isEmpty()) {
            if ($debug) {
                $this->info("No messages to update. Exiting.");
            }
            return 0;
        }
        
        $updatedCount = 0;
        $deliveredCount = 0;
        $failedCount = 0;
        
        foreach ($messages as $message) {
            try {
                // Check message status
                $statusResult = $this->smsService->checkStatus($message->provider_message_id);
                
                if ($statusResult['success']) {
                    $newStatus = $statusResult['status'];
                    $errorMessage = $statusResult['error'] ?? null;
                    
                    // Skip if status hasn't changed
                    if ($message->delivery_status === $newStatus) {
                        continue;
                    }
                    
                    // Update message status
                    $message->delivery_status = $newStatus;
                    
                    if ($newStatus === 'delivered') {
                        $message->status = 'sent';
                        $deliveredCount++;
                    } elseif ($newStatus === 'failed') {
                        $message->status = 'failed';
                        $message->error = $errorMessage;
                        $failedCount++;
                    }
                    
                    $message->save();
                    $updatedCount++;
                    
                    // Create a delivery log
                    $message->deliveryLogs()->create([
                        'status' => $newStatus,
                        'provider' => 'sms_gateway',
                        'provider_message_id' => $message->provider_message_id,
                        'provider_status' => $newStatus,
                        'error_message' => $errorMessage
                    ]);
                    
                    if ($debug) {
                        $this->line("Updated message #{$message->id} to status: {$newStatus}");
                    }
                }
            } catch (\Exception $e) {
                Log::error("Error updating campaign message status", [
                    'message_id' => $message->id,
                    'provider_message_id' => $message->provider_message_id,
                    'error' => $e->getMessage()
                ]);
                
                if ($debug) {
                    $this->error("Error updating message #{$message->id}: {$e->getMessage()}");
                }
            }
        }
        
        if ($debug) {
            $this->info("Status update complete:");
            $this->info("- Messages updated: {$updatedCount}");
            $this->info("- Delivered: {$deliveredCount}");
            $this->info("- Failed: {$failedCount}");
        }
        
        Log::info("Campaign status update job completed", [
            'updated' => $updatedCount,
            'delivered' => $deliveredCount,
            'failed' => $failedCount
        ]);
        
        return 0;
    }
}