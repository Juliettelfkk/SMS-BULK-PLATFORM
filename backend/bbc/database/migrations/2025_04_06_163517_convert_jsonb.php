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
        if (DB::connection()->getDriverName() === 'pgsql') {
            $campaigns = DB::table('campagnes')->get();
            
            foreach ($campaigns as $campaign) {
                if (!empty($campaign->contact_files)) {
                    if (is_string($campaign->contact_files) && 
                        (str_starts_with(trim($campaign->contact_files), '[') || 
                         str_starts_with(trim($campaign->contact_files), '{'))) {
                        try {
                            $decodedOnce = json_decode($campaign->contact_files, true);
                            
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
                            \Illuminate\Support\Facades\Log::error("Error fixing JSON for campaign {$campaign->id}: " . $e->getMessage());
                        }
                    }
                }
            }
            
            DB::statement('ALTER TABLE campagnes ALTER COLUMN contact_files TYPE jsonb USING contact_files::jsonb');
        }
        
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE campagnes ALTER COLUMN contact_files TYPE json USING contact_files::json');
        }
        
    }
};