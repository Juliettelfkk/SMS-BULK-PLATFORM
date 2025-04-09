<?php

namespace App\Console\Commands;

use App\Jobs\CheckScheduledCampaigns;
use Illuminate\Console\Command;

class TestScheduledCampaigns extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'campaigns:check-scheduled';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Check and process scheduled campaigns for testing purposes';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Running scheduled campaign check...');
        
        dispatch(new CheckScheduledCampaigns());
        
        $this->info('Campaign check job dispatched.');
        $this->info('Check logs for more details about processed campaigns.');
    }
}