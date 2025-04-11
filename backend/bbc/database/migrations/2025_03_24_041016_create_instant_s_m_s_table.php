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
        Schema::create('instant_sms', function (Blueprint $table) {
            $table->id();
            $table->text('message');
            $table->enum('status', ['pending', 'processing', 'completed', 'failed'])->default('pending');
            $table->integer('total_recipients')->default(0);
            $table->integer('completed_recipients')->default(0);
            $table->integer('failed_recipients')->default(0);
            $table->foreignId('user_id')->constrained('users');
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
        });


    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('instant_s_m_s');
    }
};
