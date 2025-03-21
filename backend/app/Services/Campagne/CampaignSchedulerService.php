<?php

namespace App\Services\Campagne;

use App\Models\Campagne;
use Carbon\Carbon;
use Cron\CronExpression;

class CampaignSchedulerService
{
    /**
     * Schedule a campaign based on the provided data
     */
    public function scheduleCampaign(Campagne $campaign, array $data): Campagne
    {
        $campaign->schedule_type = $data['schedule_type'];

        if ($data['schedule_type'] === 'fixed') {
            $campaign->scheduled_at = Carbon::parse($data['scheduled_at']);
            $campaign->cron_expression = null;
        } elseif ($data['schedule_type'] === 'cron') {
            $campaign->cron_expression = $data['cron_expression'];
            $campaign->scheduled_at = null;
        } else {
            // Handle other schedule types or set to null if none
            $campaign->scheduled_at = null;
            $campaign->cron_expression = null;
        }

        $campaign->save();

        return $campaign;
    }

    /**
     * Get human-readable schedule description
     */
    public function getReadableSchedule(Campagne $campaign): string
    {
        if ($campaign->schedule_type === 'fixed' && $campaign->scheduled_at) {
            return "Scheduled At: " . Carbon::parse($campaign->scheduled_at)->format('F j, Y, g:i A');
        } elseif ($campaign->schedule_type === 'cron' && $campaign->cron_expression) {
            return "Scheduled At: " . $campaign->cron_expression . " (" . $this->cronToHuman($campaign->cron_expression) . ")";
        }

        return "Not scheduled";
    }

    /**
     * Convert cron expression to human-readable format
     */
    private function cronToHuman(string $expression): string
    {
        $commonPatterns = [
            "0 0 * * *" => "Daily at midnight",
            "0 12 * * *" => "Daily at noon",
            "0 0 * * 0" => "Weekly on Sunday at midnight",
            "0 0 1 * *" => "Monthly on the 1st at midnight",
            "0 0 1 1 *" => "Yearly on January 1st at midnight",
            "0 * * * *" => "Every hour",
            "* * * * *" => "Every minute"
        ];

        if (isset($commonPatterns[$expression])) {
            return $commonPatterns[$expression];
        }

        // If it's not a common pattern, we could use a more complex parser
        // or just return the raw expression
        return "Custom schedule";
    }

    /**
     * Check if a campaign should run now
     */
    public function shouldRunNow(Campagne $campaign): bool
    {
        if ($campaign->status !== 'active') {
            return false;
        }

        if ($campaign->schedule_type === 'fixed') {
            return Carbon::now()->gte(Carbon::parse($campaign->scheduled_at));
        } elseif ($campaign->schedule_type === 'cron') {
            $cron = new CronExpression($campaign->cron_expression);
            return $cron->isDue();
        }

        return false;
    }
}
