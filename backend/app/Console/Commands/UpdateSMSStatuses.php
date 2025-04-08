<?php

namespace App\Console\Commands;

use App\Models\InstantSMS;
use App\Services\InstantSMS\InstantSMSService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Symfony\Component\Process\Process;

class UpdateSMSStatuses extends Command
{
    protected $signature = 'sms:update-statuses 
                            {--debug : Output detailed debug information}
                            {--processes=20 : Number of parallel processes to spawn}
                            {--hours=24 : Check SMS from the last N hours}';
                            
    protected $description = 'Update delivery statuses for SMS messages using multiple processes';

    protected $instantSMSService;

    public function __construct(InstantSMSService $instantSMSService)
    {
        parent::__construct();
        $this->instantSMSService = $instantSMSService;
    }

    public function handle()
    {
        $debug = $this->option('debug');
        $processCount = (int)$this->option('processes');
        $hours = (int)$this->option('hours');
        
        $this->info('Starting SMS status update with true parallel processing...');
        Log::info('SMS status update job started', [
            'process_count' => $processCount,
            'hours' => $hours
        ]);

        // Get total count of SMS to process
        $totalCount = InstantSMS::where('created_at', '>=', now()->subHours($hours))
            ->whereIn('status', ['pending', 'processing', 'partial'])
            ->count();
            
        $this->info("Found {$totalCount} SMS messages to check.");
        
        if ($totalCount === 0) {
            $this->info("No messages to process. Exiting.");
            return 0;
        }
        
        // Split work by ID ranges for true parallelism
        $smsIds = InstantSMS::where('created_at', '>=', now()->subHours($hours))
            ->whereIn('status', ['pending', 'processing', 'partial'])
            ->orderBy('id')
            ->pluck('id')
            ->toArray();
            
        // Create chunks of IDs to process in parallel
        $chunks = array_chunk($smsIds, ceil(count($smsIds) / min($processCount, count($smsIds))));
        
        $this->info("Launching " . count($chunks) . " parallel processes...");
        
        // Start multiple processes in parallel
        $processes = [];
        foreach ($chunks as $index => $idChunk) {
            if (empty($idChunk)) continue;
            
            $idList = implode(',', $idChunk);
            $debugFlag = $debug ? '--debug' : '';
            
            // Create a child process to handle this chunk
            $process = new Process([
                'php', 
                base_path('artisan'), 
                'sms:process-chunk',
                $idList,
                $debugFlag
            ]);
            
            $process->start();
            $processes[] = [
                'process' => $process,
                'index' => $index + 1,
                'count' => count($idChunk)
            ];
            
            if ($debug) {
                $this->info("Started process #{$index} to handle " . count($idChunk) . " SMS messages");
            }
        }
        
        // Monitor processes and collect results
        $completedProcesses = 0;
        $updatedCount = 0;
        $messageUpdates = 0;
        
        while (count($processes) > 0) {
            foreach ($processes as $key => $processData) {
                $process = $processData['process'];
                
                // Check if process has finished
                if (!$process->isRunning()) {
                    $completedProcesses++;
                    
                    // Parse output to get statistics
                    $output = $process->getOutput();
                    if (preg_match('/STATS:(\d+):(\d+)/', $output, $matches)) {
                        $updatedCount += (int)$matches[1];
                        $messageUpdates += (int)$matches[2];
                    }
                    
                    if ($debug) {
                        $this->info("Process #{$processData['index']} completed");
                        $this->line($output);
                    } else {
                        $this->info("Process #{$processData['index']} completed ({$processData['count']} SMS processed)");
                    }
                    
                    // Remove process from active list
                    unset($processes[$key]);
                }
            }
            
            // Don't consume all CPU checking status
            if (!empty($processes)) {
                usleep(250000); // 250ms
            }
        }

        $this->info("All processes completed!");
        $this->info("Final results:");
        $this->info("- Total SMS processed: {$totalCount}");
        $this->info("- SMS records updated: {$updatedCount}");
        $this->info("- Individual message status changes: {$messageUpdates}");
        
        Log::info("SMS status update job completed", [
            'sms_processed' => $totalCount,
            'sms_updated' => $updatedCount,
            'total_message_updates' => $messageUpdates
        ]);

        return 0;
    }
}