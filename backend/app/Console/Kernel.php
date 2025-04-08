<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     *
     * @param  \Illuminate\Console\Scheduling\Schedule  $schedule
     * @return void
     */
    protected function schedule(Schedule $schedule)
    {
        // Check for campaigns to process every minute
        $schedule->command('campaigns:process --debug')
                ->everyMinute()
                ->withoutOverlapping();
        
        // Update campaign message statuses every minute
        $schedule->command('campaigns:update-statuses --hours=48 --debug')
                ->everyMinute()
                ->withoutOverlapping();
        
        // Update SMS statuses every minute with parallel processing
        $schedule->command('sms:update-statuses --processes=20 --hours=48 --debug')
                ->everyMinute()
                ->withoutOverlapping();
    }

    /**
     * Register the commands for the application.
     *
     * @return void
     */
    protected function commands()
    {
        $this->load(__DIR__.'/Commands');

        require base_path('routes/console.php');
    }

    /**
     * The commands to be registered.
     *
     * @var array
     */
    protected $commands = [
        \App\Console\Commands\UpdateSMSStatuses::class,
        \App\Console\Commands\ProcessScheduledCampaigns::class,
        \App\Console\Commands\UpdateCampaignStatuses::class,
        \App\Console\Commands\DebugTemplateCommand::class,
        // \App\Console\Commands\ProcessSMSChunk::class,
    ];
}