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
        Schema::create('campagne_contacts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campagne_id')->constrained()->onDelete('cascade');
            $table->foreignId('contact_id')->constrained()->onDelete('cascade');
            $table->enum('status', ['pending', 'sent', 'failed'])->default('pending');
            $table->timestamp('sent_at')->nullable();//the message was actually sent time.
            $table->timestamp('scheduled_at')->nullable(); //the message was scheduled time
            $table->string('delivery_status')->default('unknown');
            $table->text('error')->nullable();
            $table->string('batch_id')->nullable()->index();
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
        Schema::dropIfExists('campagne_contacts');
    }
};
