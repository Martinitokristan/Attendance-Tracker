<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\StudentController;
use App\Http\Controllers\API\TeacherController;
use App\Http\Controllers\API\SubjectController;
use App\Http\Controllers\API\SectionController;
use App\Http\Controllers\API\ClassScheduleController;
use App\Http\Controllers\API\AttendanceController;
use App\Http\Controllers\API\EnrollmentController;
use App\Http\Controllers\API\AdminController;
use App\Http\Controllers\API\DepartmentController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Admin Authentication Routes (Public - no auth required)
Route::post('admin/login', [AdminController::class, 'login']);
Route::post('admin/logout', [AdminController::class, 'logout']);
Route::get('admin/check', [AdminController::class, 'check']);
Route::get('admin/user', [AdminController::class, 'check']);

// Protected Admin Routes - Require Admin Authentication
Route::prefix('admin')->middleware('admin')->group(function () {
    
    // Admin Password Change
    Route::post('change-password', [AdminController::class, 'changePassword']);
        
        // Student Routes - Specific routes BEFORE resource routes
        Route::get('students/section/{sectionId}', [StudentController::class, 'getBySection']);
        Route::get('students/archived/all', [StudentController::class, 'archived']);
        Route::post('students/{id}/restore', [StudentController::class, 'restore']);
        Route::delete('students/{id}/force-delete', [StudentController::class, 'forceDelete']);
        Route::apiResource('students', StudentController::class);

        // Teacher Routes - Specific routes BEFORE resource routes
        Route::get('teachers/archived/all', [TeacherController::class, 'archived']);
        Route::post('teachers/{id}/restore', [TeacherController::class, 'restore']);
        Route::delete('teachers/{id}/force-delete', [TeacherController::class, 'forceDelete']);
        Route::apiResource('teachers', TeacherController::class);

        // Department Routes
        Route::apiResource('departments', DepartmentController::class);

        // Subject Routes - Specific routes BEFORE resource routes
        Route::get('subjects/archived/all', [SubjectController::class, 'archived']);
        Route::post('subjects/{id}/restore', [SubjectController::class, 'restore']);
        Route::delete('subjects/{id}/force-delete', [SubjectController::class, 'forceDelete']);
        Route::apiResource('subjects', SubjectController::class);

        // Section Routes - Specific routes BEFORE resource routes
        Route::get('sections/archived/all', [SectionController::class, 'archived']);
        Route::post('sections/{id}/restore', [SectionController::class, 'restore']);
        Route::delete('sections/{id}/force-delete', [SectionController::class, 'forceDelete']);
        Route::apiResource('sections', SectionController::class);

        // Enrollment Routes - Specific routes BEFORE resource routes
        Route::get('enrollments/archived/all', [EnrollmentController::class, 'archived']);
        Route::post('enrollments/{id}/restore', [EnrollmentController::class, 'restore']);
        Route::delete('enrollments/{id}/force-delete', [EnrollmentController::class, 'forceDelete']);
        Route::apiResource('enrollments', EnrollmentController::class);

        // Class Schedule Routes - Specific routes BEFORE resource routes
        Route::get('schedules/archived/all', [ClassScheduleController::class, 'archived']);
        Route::post('schedules/{id}/restore', [ClassScheduleController::class, 'restore']);
        Route::delete('schedules/{id}/force-delete', [ClassScheduleController::class, 'forceDelete']);
        Route::apiResource('schedules', ClassScheduleController::class);

        // Attendance Routes - Specific routes BEFORE resource routes
        Route::post('attendance/bulk', [AttendanceController::class, 'bulkStore']);
        Route::get('attendance/today/all', [AttendanceController::class, 'today']);
        Route::get('attendance/student/{studentId}', [AttendanceController::class, 'getByStudent']);
        Route::get('attendance/schedule/{scheduleId}', [AttendanceController::class, 'getBySchedule']);
        Route::get('attendance/statistics/summary', [AttendanceController::class, 'statistics']);
        Route::get('attendance/perfect/students', [AttendanceController::class, 'perfectAttendance']);
        Route::get('attendance/daily/analytics', [AttendanceController::class, 'dailyAnalytics']);
        Route::apiResource('attendance', AttendanceController::class);
});

