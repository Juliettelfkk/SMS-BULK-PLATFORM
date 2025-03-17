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
        Schema::create('campagnes', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->foreignId('template_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('type_id')->nullable()->constrained('types')->onDelete('set null');
            $table->enum('status', ['active', 'inactive'])->default('inactive');
            $table->enum('execution_status', ['draft', 'scheduled', 'running', 'completed', 'failed'])->default('draft');
            $table->timestamp('scheduled_at')->nullable();
            $table->enum('schedule_type', ['date', 'cron'])->default('date');
            $table->string('cron_expression')->nullable();
            $table->json('contact_files')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->timestamps();
        });

        // Create pivot table for campaign contacts
        Schema::create('campaign_contact', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campagne_id')->constrained()->onDelete('cascade');
            $table->foreignId('contact_id')->constrained()->onDelete('cascade');
            $table->timestamps();

            $table->unique(['campagne_id', 'contact_id']);
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('campaign_contact');
        Schema::dropIfExists('campagnes');
    }
};
