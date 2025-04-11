<?php

namespace App\Console\Commands;

use App\Models\InstantSMS;
use App\Services\InstantSMS\InstantSMSService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class ProcessSMSChunk extends Command
{
    protected $signature = 'sms:process-chunk {ids} {--debug}';
    protected $description = 'Process a chunk of SMS IDs (internal use by update-statuses command)';

    protected $instantSMSService;

    public function __construct(InstantSMSService $instantSMSService)
    {
        parent::__construct();
        $this->instantSMSService = $instantSMSService;
    }

    public function handle()
    {
        $debug = $this->option('debug');
        $ids = explode(',', $this->argument('ids'));
        
        if ($debug) {
            $this->info("Processing chunk with " . count($ids) . " SMS IDs");
        }
        
        $updatedCount = 0;
        $messageUpdates = 0;
        
        foreach ($ids as $id) {
            DB::beginTransaction();
            try {
                // Get SMS with lock to prevent race conditions
                $sms = InstantSMS::lockForUpdate()->find($id);
                
                if (!$sms || !in_array($sms->status, ['pending', 'processing', 'partial'])) {
                    DB::rollBack();
                    continue;
                }
                
                if ($debug) {
                    $this->line("Processing SMS #{$sms->id} (status: {$sms->status})");
                }
                
                $result = $this->instantSMSService->updateDeliveryStatuses($sms);
                
                if ($result['success']) {
                    $updatedCount++;
                    $messageUpdates += $result['updated'];
                    
                    if ($debug) {
                        $this->line("  Updated {$result['updated']} message statuses");
                        $this->line("  Delivered: {$result['delivered']}, Failed: {$result['failed']}");
                        $this->line("  New status: {$result['instant_sms']->status}");
                    }
                }
                
                DB::commit();
            } catch (\Exception $e) {
                DB::rollBack();
                if ($debug) {
                    $this->error("Error with SMS #{$id}: " . $e->getMessage());
                }
                Log::error("Error processing SMS #{$id}: " . $e->getMessage());
            }
        }
        
        // Output results in a format that can be parsed by the parent command
        $this->line("STATS:{$updatedCount}:{$messageUpdates}");
        
        if ($debug) {
            $this->info("Chunk processed: Updated {$updatedCount} SMS with {$messageUpdates} message changes");
        }
        
        return 0;
    }
}