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
        Schema::table('campagne_contacts', function (Blueprint $table) {
            // Add provider_message_id column if it doesn't exist
            if (!Schema::hasColumn('campagne_contacts', 'provider_message_id')) {
                $table->string('provider_message_id')->nullable()->after('delivery_status');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('campagne_contacts', function (Blueprint $table) {
            if (Schema::hasColumn('campagne_contacts', 'provider_message_id')) {
                $table->dropColumn('provider_message_id');
            }
        });
    }
};