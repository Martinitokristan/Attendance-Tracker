<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\AttendanceRecord;
use App\Models\Student;
use App\Models\ClassSchedule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AttendanceController extends Controller
{
    /**
     * Get all attendance records with filters
     */
    public function index(Request $request)
    {
        $query = AttendanceRecord::with(['student', 'classSchedule.subject', 'classSchedule.section', 'markedByTeacher']);

        // Apply filters
        if ($request->has('date')) {
            $query->whereDate('attendance_date', $request->date);
        }

        if ($request->has('student_id')) {
            $query->where('student_id', $request->student_id);
        }

        if ($request->has('schedule_id')) {
            $query->where('schedule_id', $request->schedule_id);
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by section
        if ($request->has('section_id')) {
            $query->whereHas('classSchedule', function ($q) use ($request) {
                $q->where('section_id', $request->section_id);
            });
        }

        // Filter by subject
        if ($request->has('subject_id')) {
            $query->whereHas('classSchedule', function ($q) use ($request) {
                $q->where('subject_id', $request->subject_id);
            });
        }

        $attendance = $query->orderBy('attendance_date', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $attendance
        ]);
    }

    /**
     * Mark attendance for a class
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'student_id' => 'required|exists:students,student_id',
            'schedule_id' => 'required|exists:class_schedules,schedule_id',
            'attendance_date' => 'required|date',
            'status' => 'required|in:Present,Absent,Late,Excused',
            'time_in' => 'nullable|date_format:H:i:s',
            'remarks' => 'nullable|string',
            'marked_by' => 'required|exists:teachers,teacher_id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Check if attendance already exists for this student, schedule, and date
        $existingAttendance = AttendanceRecord::where('student_id', $request->student_id)
            ->where('schedule_id', $request->schedule_id)
            ->whereDate('attendance_date', $request->attendance_date)
            ->first();

        if ($existingAttendance) {
            return response()->json([
                'success' => false,
                'message' => 'Attendance already marked for this student in this class today'
            ], 409);
        }

        $attendance = AttendanceRecord::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Attendance marked successfully',
            'data' => $attendance->load(['student', 'classSchedule.subject'])
        ], 201);
    }

    /**
     * Mark attendance for multiple students
     */
    public function bulkStore(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'attendance_records' => 'required|array',
            'attendance_records.*.student_id' => 'required|exists:students,student_id',
            'attendance_records.*.schedule_id' => 'required|exists:class_schedules,schedule_id',
            'attendance_records.*.attendance_date' => 'required|date',
            'attendance_records.*.status' => 'required|in:Present,Absent,Late,Excused',
            'attendance_records.*.time_in' => 'nullable|date_format:H:i:s',
            'attendance_records.*.remarks' => 'nullable|string',
            'attendance_records.*.marked_by' => 'required|exists:teachers,teacher_id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        DB::beginTransaction();
        try {
            $createdRecords = [];
            
            foreach ($request->attendance_records as $record) {
                // Check if attendance already exists
                $existingAttendance = AttendanceRecord::where('student_id', $record['student_id'])
                    ->where('schedule_id', $record['schedule_id'])
                    ->whereDate('attendance_date', $record['attendance_date'])
                    ->first();

                if (!$existingAttendance) {
                    $createdRecords[] = AttendanceRecord::create($record);
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Bulk attendance marked successfully',
                'data' => $createdRecords,
                'count' => count($createdRecords)
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error marking bulk attendance',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update attendance record
     */
    public function update(Request $request, $id)
    {
        $attendance = AttendanceRecord::find($id);

        if (!$attendance) {
            return response()->json([
                'success' => false,
                'message' => 'Attendance record not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'sometimes|required|in:Present,Absent,Late,Excused',
            'time_in' => 'nullable|date_format:H:i:s',
            'remarks' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $attendance->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Attendance updated successfully',
            'data' => $attendance->load(['student', 'classSchedule.subject'])
        ]);
    }

    /**
     * Delete attendance record
     */
    public function destroy($id)
    {
        $attendance = AttendanceRecord::find($id);

        if (!$attendance) {
            return response()->json([
                'success' => false,
                'message' => 'Attendance record not found'
            ], 404);
        }

        $attendance->delete();

        return response()->json([
            'success' => true,
            'message' => 'Attendance record deleted successfully'
        ]);
    }

    /**
     * Get today's attendance
     */
    public function today()
    {
        $attendance = AttendanceRecord::with(['student', 'classSchedule.subject', 'markedByTeacher'])
            ->whereDate('attendance_date', today())
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $attendance,
            'date' => today()->format('Y-m-d')
        ]);
    }

    /**
     * Get attendance by student
     */
    public function getByStudent($studentId)
    {
        $attendance = AttendanceRecord::with(['classSchedule.subject', 'markedByTeacher'])
            ->where('student_id', $studentId)
            ->orderBy('attendance_date', 'desc')
            ->get();

        // Calculate statistics
        $stats = [
            'total' => $attendance->count(),
            'present' => $attendance->where('status', 'Present')->count(),
            'absent' => $attendance->where('status', 'Absent')->count(),
            'late' => $attendance->where('status', 'Late')->count(),
            'excused' => $attendance->where('status', 'Excused')->count(),
            'attendance_rate' => $attendance->count() > 0 
                ? round(($attendance->where('status', 'Present')->count() / $attendance->count()) * 100, 2) 
                : 0
        ];

        return response()->json([
            'success' => true,
            'data' => $attendance,
            'statistics' => $stats
        ]);
    }

    /**
     * Get attendance by schedule/class
     */
    public function getBySchedule($scheduleId, Request $request)
    {
        $query = AttendanceRecord::with(['student', 'markedByTeacher'])
            ->where('schedule_id', $scheduleId);

        if ($request->has('date')) {
            $query->whereDate('attendance_date', $request->date);
        }

        $attendance = $query->orderBy('attendance_date', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $attendance
        ]);
    }

    /**
     * Get attendance statistics
     */
    public function statistics(Request $request)
    {
        $query = AttendanceRecord::query();

        // Filter by date range
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('attendance_date', [$request->start_date, $request->end_date]);
        }

        if ($request->has('student_id')) {
            $query->where('student_id', $request->student_id);
        }

        $records = $query->get();

        $stats = [
            'total_records' => $records->count(),
            'present' => $records->where('status', 'Present')->count(),
            'absent' => $records->where('status', 'Absent')->count(),
            'late' => $records->where('status', 'Late')->count(),
            'excused' => $records->where('status', 'Excused')->count(),
            'attendance_rate' => $records->count() > 0 
                ? round((($records->where('status', 'Present')->count() + $records->where('status', 'Late')->count()) / $records->count()) * 100, 2)
                : 0
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get students with perfect attendance
     */
    public function perfectAttendance(Request $request)
    {
        $startDate = $request->input('start_date', now()->startOfMonth());
        $endDate = $request->input('end_date', now()->endOfMonth());

        $perfectStudents = Student::whereHas('attendanceRecords', function ($query) use ($startDate, $endDate) {
            $query->whereBetween('attendance_date', [$startDate, $endDate]);
        })
        ->whereDoesntHave('attendanceRecords', function ($query) use ($startDate, $endDate) {
            $query->whereBetween('attendance_date', [$startDate, $endDate])
                  ->whereIn('status', ['Absent', 'Late']);
        })
        ->with(['attendanceRecords' => function ($query) use ($startDate, $endDate) {
            $query->whereBetween('attendance_date', [$startDate, $endDate]);
        }])
        ->get();

        return response()->json([
            'success' => true,
            'data' => $perfectStudents,
            'count' => $perfectStudents->count()
        ]);
    }

    /**
     * Get daily attendance analytics for charts
     */
    public function dailyAnalytics(Request $request)
    {
        $startDate = $request->input('start_date', now()->subDays(7));
        $endDate = $request->input('end_date', now());

        $dailyData = AttendanceRecord::selectRaw('
                DATE(attendance_date) as date,
                COUNT(CASE WHEN status = "Present" THEN 1 END) as present,
                COUNT(CASE WHEN status = "Absent" THEN 1 END) as absent,
                COUNT(CASE WHEN status = "Late" THEN 1 END) as late,
                COUNT(CASE WHEN status = "Excused" THEN 1 END) as excused,
                COUNT(*) as total
            ')
            ->whereBetween('attendance_date', [$startDate, $endDate])
            ->groupBy('date')
            ->orderBy('date', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $dailyData
        ]);
    }
}

