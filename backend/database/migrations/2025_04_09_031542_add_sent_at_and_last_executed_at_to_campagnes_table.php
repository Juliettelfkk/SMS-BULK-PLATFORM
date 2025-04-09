<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('campagnes', function (Blueprint $table) {
            // Add sent_at field to track when campaign was last sent
            if (!Schema::hasColumn('campagnes', 'sent_at')) {
                $table->timestamp('sent_at')->nullable();
            }
            
            // Add last_executed_at field to track when recurring campaigns were executed
            if (!Schema::hasColumn('campagnes', 'last_executed_at')) {
                $table->timestamp('last_executed_at')->nullable();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('campagnes', function (Blueprint $table) {
            $table->dropColumn(['sent_at', 'last_executed_at']);
        });
    }
};