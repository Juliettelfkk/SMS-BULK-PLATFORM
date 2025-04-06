<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // Only create the table if it doesn't exist
        if (!Schema::hasTable('campagne_contact_groups')) {
            Schema::create('campagne_contact_groups', function (Blueprint $table) {
                $table->id();
                $table->foreignId('campagne_id')->constrained('campagnes')->onDelete('cascade');
                $table->foreignId('group_id')->constrained('contact_groups')->onDelete('cascade');
                $table->timestamps();
                
                // Prevent duplicate entries
                $table->unique(['campagne_id', 'group_id']);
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
        Schema::dropIfExists('campagne_contact_groups');
    }
};