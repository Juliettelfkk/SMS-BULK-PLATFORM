<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Enums\TemplateLanguage;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // Modify the 'language' column to use enum
        Schema::table('templates', function (Blueprint $table) {
            // Drop the existing 'language' column
            $table->dropColumn('language');
        });

        // Add the new 'language' column as enum
        Schema::table('templates', function (Blueprint $table) {
            $table->enum('language', array_column(TemplateLanguage::cases(), 'value'))
                ->after('variables'); // Adjust the position if needed
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        // Revert the changes in case of rollback
        Schema::table('templates', function (Blueprint $table) {
            // Drop the enum 'language' column
            $table->dropColumn('language');
        });

        // Add back the original 'language' column as string
        Schema::table('templates', function (Blueprint $table) {
            $table->string('language')->after('variables'); // Adjust the position if needed
        });
    }
};
