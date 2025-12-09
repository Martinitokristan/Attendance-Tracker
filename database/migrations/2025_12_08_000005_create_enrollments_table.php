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
        Schema::create('enrollments', function (Blueprint $table) {
            $table->id('enrollment_id');
            $table->foreignId('student_id')->constrained('students', 'student_id')->onDelete('cascade');
            $table->foreignId('section_id')->constrained('sections', 'section_id')->onDelete('cascade');
            $table->string('academic_year', 9);
            $table->enum('semester', ['First', 'Second', 'Summer'])->default('First');
            $table->date('enrollment_date');
            $table->enum('status', ['active', 'dropped', 'completed', 'pending', 'approved'])->default('pending');
            $table->timestamps();
            
            // Indexes for better query performance
            $table->index('student_id');
            $table->index('section_id');
            $table->index('academic_year');
            $table->index('status');
            
            // Ensure a student can't be enrolled in the same section twice in the same semester
            $table->unique(['student_id', 'section_id', 'academic_year', 'semester']);
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('enrollments');
    }
};
