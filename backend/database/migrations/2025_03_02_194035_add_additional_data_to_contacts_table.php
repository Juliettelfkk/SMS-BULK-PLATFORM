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
        // Check if column already exists to avoid errors
        if (!Schema::hasColumn('contacts', 'additional_data')) {
            Schema::table('contacts', function (Blueprint $table) {
                $table->jsonb('additional_data')->nullable();
                
                // Add index for better performance when querying specific keys
                // Only add if your PostgreSQL version supports it
                try {
                    $table->index([DB::raw('additional_data jsonb_path_ops')], 'contacts_additional_data_idx', 'gin');
                } catch (\Exception $e) {
                    // If this fails, create a simpler index
                    try {
                        DB::statement('CREATE INDEX contacts_additional_data_idx ON contacts USING gin (additional_data)');
                    } catch (\Exception $e) {
                        // If gin indexing fails, log it but continue
                        \Log::warning('Could not create gin index on additional_data: ' . $e->getMessage());
                    }
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('contacts', function (Blueprint $table) {
            // Remove index first
            $table->dropIndex('contacts_additional_data_idx');
            $table->dropColumn('additional_data');
        });
    }
};