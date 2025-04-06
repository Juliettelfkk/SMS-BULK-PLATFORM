<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // For PostgreSQL - properly convert to JSONB and fix double-encoded JSON
        if (DB::connection()->getDriverName() === 'pgsql') {
            // First, fix any double-encoded JSON strings
            $campaigns = DB::table('campagnes')->get();
            
            foreach ($campaigns as $campaign) {
                if (!empty($campaign->contact_files)) {
                    // Check if it's a string and looks like JSON (starts with [ or {)
                    if (is_string($campaign->contact_files) && 
                        (str_starts_with(trim($campaign->contact_files), '[') || 
                         str_starts_with(trim($campaign->contact_files), '{'))) {
                        try {
                            // Decode it once to get regular JSON string
                            $decodedOnce = json_decode($campaign->contact_files, true);
                            
                            // If it's still a string and looks like JSON, decode again
                            if (is_string($decodedOnce) && 
                                (str_starts_with(trim($decodedOnce), '[') || 
                                 str_starts_with(trim($decodedOnce), '{'))) {
                                $decodedTwice = json_decode($decodedOnce, true);
                                
                                // Update with properly formatted JSON
                                DB::table('campagnes')
                                    ->where('id', $campaign->id)
                                    ->update(['contact_files' => json_encode($decodedTwice)]);
                            }
                        } catch (\Exception $e) {
                            // Log the error but continue
                            \Illuminate\Support\Facades\Log::error("Error fixing JSON for campaign {$campaign->id}: " . $e->getMessage());
                        }
                    }
                }
            }
            
            // Now convert to JSONB
            DB::statement('ALTER TABLE campagnes ALTER COLUMN contact_files TYPE jsonb USING contact_files::jsonb');
        }
        
        // For MySQL, no need to change as newer versions use binary storage by default
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        // For PostgreSQL - convert back to regular JSON if needed
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE campagnes ALTER COLUMN contact_files TYPE json USING contact_files::json');
        }
        
        // For MySQL, no action needed
    }
};