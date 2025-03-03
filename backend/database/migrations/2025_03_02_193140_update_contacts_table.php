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
        Schema::create('contacts', function (Blueprint $table) {
            $table->id();
            $table->string('full_name')->nullable();
            $table->string('email')->nullable();
            $table->string('phone_number'); // Required field
            $table->text('address')->nullable();
            $table->foreignId('contact_file_id')->nullable()->constrained('contact_files')->nullOnDelete();
            
            // JSONB column for additional flexible data
            $table->jsonb('additional_data')->nullable();
            
            // Index on phone number for faster lookups
            $table->index('phone_number');
            
            // Optional index on the JSONB column for better performance when querying specific keys
            $table->index([DB::raw('additional_data jsonb_path_ops')], 'contacts_additional_data_idx', 'gin');
            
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
        Schema::dropIfExists('contacts');
    }
};