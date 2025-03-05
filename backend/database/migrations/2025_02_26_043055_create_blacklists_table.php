<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateBlacklistsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('blacklists', function (Blueprint $table) {
            $table->id();
            $table->string('phone_number');
            $table->foreignId('campaign_id')->nullable()->constrained('campagnes')->onDelete('cascade');
            $table->text('reason');
            $table->boolean('block_all_campaigns')->default(false);
            $table->timestamps();

            // Add indexes for performance
            $table->index('phone_number');
            $table->index('campaign_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('blacklists');
    }
}