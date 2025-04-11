<?php

namespace App\Console;

use App\Jobs\CheckScheduledCampaigns;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule): void
    {
        // Run the campaign scheduler every minute
        $schedule->job(new CheckScheduledCampaigns())->everyMinute();
        
        // You might also want to add this line if you want to ensure your jobs run even with heavy load
        // $schedule->job(new CheckScheduledCampaigns())->everyMinute()->withoutOverlapping();
    }

    /**
     * Register the commands for the application.
     */
    protected function commands(): void
    {
        $this->load(__DIR__.'/Commands');

        require base_path('routes/console.php');
    }
}