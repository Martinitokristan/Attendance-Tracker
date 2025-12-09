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
        // Add department_id to teachers table
        Schema::table('teachers', function (Blueprint $table) {
            $table->unsignedBigInteger('department_id')->nullable()->after('teacher_id');
            $table->foreign('department_id')
                  ->references('department_id')
                  ->on('departments')
                  ->onDelete('set null');
            $table->index('department_id');
        });

        // Add department_id to sections table
        Schema::table('sections', function (Blueprint $table) {
            $table->unsignedBigInteger('department_id')->nullable()->after('section_id');
            $table->foreign('department_id')
                  ->references('department_id')
                  ->on('departments')
                  ->onDelete('set null');
            $table->index('department_id');
        });

        // Add department_id to subjects table
        Schema::table('subjects', function (Blueprint $table) {
            $table->unsignedBigInteger('department_id')->nullable()->after('subject_id');
            $table->foreign('department_id')
                  ->references('department_id')
                  ->on('departments')
                  ->onDelete('set null');
            $table->index('department_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('teachers', function (Blueprint $table) {
            $table->dropForeign(['department_id']);
            $table->dropColumn('department_id');
        });

        Schema::table('sections', function (Blueprint $table) {
            $table->dropForeign(['department_id']);
            $table->dropColumn('department_id');
        });

        Schema::table('subjects', function (Blueprint $table) {
            $table->dropForeign(['department_id']);
            $table->dropColumn('department_id');
        });
    }
};
