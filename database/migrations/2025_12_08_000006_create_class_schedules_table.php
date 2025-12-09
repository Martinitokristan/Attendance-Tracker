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
        Schema::create('class_schedules', function (Blueprint $table) {
            $table->id('schedule_id');
            $table->foreignId('section_id')->constrained('sections', 'section_id')->onDelete('cascade');
            $table->foreignId('subject_id')->constrained('subjects', 'subject_id')->onDelete('cascade');
            $table->foreignId('teacher_id')->constrained('teachers', 'teacher_id')->onDelete('cascade');
            $table->enum('day_of_week', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
            $table->time('start_time');
            $table->time('end_time');
            $table->string('room_number', 20)->nullable();
            $table->string('academic_year', 9);
            $table->enum('semester', ['First', 'Second', 'Summer'])->default('First');
            $table->timestamps();
            
            // Indexes for better query performance
            $table->index('section_id');
            $table->index('subject_id');
            $table->index('teacher_id');
            $table->index('day_of_week');
            $table->index('academic_year');
            
            // Ensure no scheduling conflicts for the same section (shortened name)
            $table->unique(['section_id', 'day_of_week', 'start_time', 'academic_year', 'semester'], 'schedule_unique_constraint');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('class_schedules');
    }
};
