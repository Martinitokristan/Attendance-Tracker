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
        Schema::create('sections', function (Blueprint $table) {
            $table->id('section_id');
            $table->string('section_name', 50);
            $table->integer('grade_level');
            $table->string('room_number', 20)->nullable();
            $table->integer('capacity')->default(40);
            $table->string('academic_year', 9); // e.g., "2025-2026"
            $table->timestamps();
            
            // Indexes for better query performance
            $table->index('grade_level');
            $table->index('academic_year');
            $table->unique(['section_name', 'grade_level', 'academic_year']);
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('sections');
    }
};
