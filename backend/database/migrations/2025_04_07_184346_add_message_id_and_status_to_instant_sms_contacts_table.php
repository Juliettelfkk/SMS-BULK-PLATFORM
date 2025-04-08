<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddMessageIdAndStatusToInstantSmsContactsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('instant_sms_contacts', function (Blueprint $table) {
            $table->string('message_id')->nullable()->after('contact_id');
            $table->string('status')->default('processing')->after('message_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('instant_sms_contacts', function (Blueprint $table) {
            $table->dropColumn(['message_id', 'status']);
        });
    }
}
