<?php

namespace App\Jobs;

use App\Models\InstantSMS;
use App\Services\InstantSMS\InstantSMSService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProcessSMSStatusUpdate implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $smsId;
    protected $debug;
    
    /**
     * The number of times the job may be attempted.
     *
     * @var int
     */
    public $tries = 3;
    
    /**
     * The number of seconds to wait before retrying the job.
     *
     * @var int
     */
    public $backoff = 30;

    /**
     * Create a new job instance.
     *
     * @param int $smsId
     * @param bool $debug
     * @return void
     */
    public function __construct(int $smsId, bool $debug = false)
    {
        $this->smsId = $smsId;
        $this->debug = $debug;
    }

    /**
     * Execute the job.
     *
     * @param InstantSMSService $instantSMSService
     * @return void
     */
    public function handle(InstantSMSService $instantSMSService)
    {
        try {
            // Find the SMS record
            $sms = InstantSMS::find($this->smsId);
            
            if (!$sms) {
                Log::warning("SMS ID {$this->smsId} not found for status update");
                return;
            }
            
            // Skip if status has changed (another process might have updated it)
            if (!in_array($sms->status, ['pending', 'processing', 'partial'])) {
                if ($this->debug) {
                    Log::info("Skipping SMS #{$sms->id} - status already {$sms->status}");
                }
                return;
            }
            
            // Update the delivery statuses
            $result = $instantSMSService->updateDeliveryStatuses($sms);
            
            if ($result['success']) {
                if ($this->debug) {
                    Log::info("Updated SMS #{$sms->id} statuses", [
                        'updated' => $result['updated'],
                        'delivered' => $result['delivered'],
                        'failed' => $result['failed'],
                        'new_status' => $result['instant_sms']->status
                    ]);
                }
            } else {
                Log::warning("Failed to update SMS #{$sms->id}", [
                    'error' => $result['error'] ?? 'Unknown error'
                ]);
            }
            
        } catch (\Exception $e) {
            Log::error("Error processing SMS status update for SMS #{$this->smsId}: " . $e->getMessage(), [
                'exception' => get_class($e),
                'file' => $e->getFile(),
                'line' => $e->getLine()
            ]);
            
            // Rethrow for job retry
            throw $e;
        }
    }
}