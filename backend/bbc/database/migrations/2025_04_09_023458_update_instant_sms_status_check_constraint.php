<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class UpdateInstantSmsStatusCheckConstraint extends Migration
{
    /**
     * Run the migration.
     *
     * @return void
     */
    public function up()
    {
        // For PostgreSQL
        if (DB::connection()->getDriverName() === 'pgsql') {
            // Drop the existing constraint
            DB::statement('ALTER TABLE instant_sms DROP CONSTRAINT IF EXISTS instant_sms_status_check');
            
            // Add the new constraint with 'partial' status included
            DB::statement("ALTER TABLE instant_sms ADD CONSTRAINT instant_sms_status_check CHECK (status IN ('processing', 'completed', 'failed', 'partial'))");
        }
        
        // For MySQL (which handles enums differently)
        else if (DB::connection()->getDriverName() === 'mysql') {
            // Get the current table structure
            $columns = DB::select("SHOW COLUMNS FROM instant_sms WHERE Field = 'status'");
            
            if (!empty($columns)) {
                $column = $columns[0];
                
                // Only proceed if it's an ENUM type
                if (strpos($column->Type, 'enum') === 0) {
                    // Update the enum to include 'partial'
                    if (strpos($column->Type, 'partial') === false) {
                        Schema::table('instant_sms', function (Blueprint $table) {
                            $table->enum('status', ['processing', 'completed', 'failed', 'partial'])
                                ->change();
                        });
                    }
                }
            }
        }
    }

    /**
     * Reverse the migration.
     *
     * @return void
     */
    public function down()
    {
        // For PostgreSQL
        if (DB::connection()->getDriverName() === 'pgsql') {
            // Drop the new constraint
            DB::statement('ALTER TABLE instant_sms DROP CONSTRAINT IF EXISTS instant_sms_status_check');
            
            // Add back the original constraint without 'partial'
            DB::statement("ALTER TABLE instant_sms ADD CONSTRAINT instant_sms_status_check CHECK (status IN ('processing', 'completed', 'failed'))");
        }
        
        // For MySQL
        else if (DB::connection()->getDriverName() === 'mysql') {
            // Get the current table structure
            $columns = DB::select("SHOW COLUMNS FROM instant_sms WHERE Field = 'status'");
            
            if (!empty($columns)) {
                $column = $columns[0];
                
                // Only proceed if it's an ENUM type
                if (strpos($column->Type, 'enum') === 0) {
                    Schema::table('instant_sms', function (Blueprint $table) {
                        $table->enum('status', ['processing', 'completed', 'failed'])
                            ->change();
                    });
                }
            }
        }
    }
}