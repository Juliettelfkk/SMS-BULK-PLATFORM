<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddMessageDetailsToInstantSmsContactsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('instant_sms_contacts', function (Blueprint $table) {
            // Add message_id column if not exists
            if (!Schema::hasColumn('instant_sms_contacts', 'message_id')) {
                $table->string('message_id')->nullable()->after('contact_id');
            }

            // Add status column if not exists
            if (!Schema::hasColumn('instant_sms_contacts', 'status')) {
                $table->string('status')->default('pending')->after('message_id');
            }

            // Add error column if not exists
            if (!Schema::hasColumn('instant_sms_contacts', 'error')) {
                $table->text('error')->nullable()->after('status');
            }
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
            if (Schema::hasColumn('instant_sms_contacts', 'message_id')) {
                $table->dropColumn('message_id');
            }
            if (Schema::hasColumn('instant_sms_contacts', 'status')) {
                $table->dropColumn('status');
            }
            if (Schema::hasColumn('instant_sms_contacts', 'error')) {
                $table->dropColumn('error');
            }
        });
    }
}