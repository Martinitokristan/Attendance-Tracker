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
        Schema::create('attendance_records', function (Blueprint $table) {
            $table->id('attendance_id');
            $table->foreignId('student_id')->constrained('students', 'student_id')->onDelete('cascade');
            $table->foreignId('schedule_id')->constrained('class_schedules', 'schedule_id')->onDelete('cascade');
            $table->date('attendance_date');
            $table->enum('status', ['Present', 'Absent', 'Late', 'Excused'])->default('Present');
            $table->time('time_in')->nullable();
            $table->text('remarks')->nullable();
            $table->foreignId('marked_by')->constrained('teachers', 'teacher_id');
            $table->timestamps();
            
            // Indexes for better query performance
            $table->index('student_id');
            $table->index('schedule_id');
            $table->index('attendance_date');
            $table->index('status');
            $table->index('marked_by');
            
            // Ensure a student can only have one attendance record per class schedule per date
            $table->unique(['student_id', 'schedule_id', 'attendance_date']);
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('attendance_records');
    }
};
