<?php

namespace App\Console\Commands;

use App\Models\InstantSMS;
use App\Services\InstantSMS\InstantSMSService;
use Illuminate\Console\Command;

class UpdateSMSStatuses extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'sms:update-statuses';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Update delivery statuses for recent SMS messages';

    /**
     * The instant SMS service.
     *
     * @var InstantSMSService
     */
    protected $instantSMSService;

    /**
     * Create a new command instance.
     *
     * @param InstantSMSService $instantSMSService
     * @return void
     */
    public function __construct(InstantSMSService $instantSMSService)
    {
        parent::__construct();
        $this->instantSMSService = $instantSMSService;
    }

    /**
     * Execute the console command.
     *
     * @return int
     */
    public function handle()
    {
        $this->info('Starting SMS status update check...');

        // Get recent SMS messages that are still in progress
        $recentSMS = InstantSMS::where('created_at', '>=', now()->subHours(12))
            ->whereIn('status', ['processing', 'partial'])
            ->orderBy('created_at', 'desc')
            ->limit(50)
            ->get();

        $this->info("Found {$recentSMS->count()} recent SMS messages to check.");

        $updatedCount = 0;

        foreach ($recentSMS as $sms) {
            $this->info("Checking SMS #{$sms->id}...");
            
            $result = $this->instantSMSService->updateDeliveryStatuses($sms);
            
            if ($result['success'] && $result['updated'] > 0) {
                $this->info("  Updated {$result['updated']} message statuses.");
                $this->info("  Delivered: {$result['delivered']}, Failed: {$result['failed']}");
                $updatedCount++;
            } else {
                $this->info("  No status changes detected.");
            }
        }

        $this->info("Completed SMS status updates. Updated {$updatedCount} SMS records.");

        return 0;
    }
}