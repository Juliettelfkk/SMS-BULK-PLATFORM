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
        Schema::create('instant_sms_groups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sms_id')->constrained('instant_sms')->onDelete('cascade');
            $table->foreignId('group_id')->constrained('contact_groups')->onDelete('cascade');
            $table->timestamps();

            $table->unique(['sms_id', 'group_id']);
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('instant_sms_groups');
    }
};
