<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\ClassSchedule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ClassScheduleController extends Controller
{
    public function index(Request $request)
    {
        $query = ClassSchedule::with(['section', 'subject', 'teacher']);

        if ($request->has('section_id')) {
            $query->where('section_id', $request->section_id);
        }

        if ($request->has('teacher_id')) {
            $query->where('teacher_id', $request->teacher_id);
        }

        if ($request->has('day_of_week')) {
            $query->where('day_of_week', $request->day_of_week);
        }

        $schedules = $query->orderBy('day_of_week')
                          ->orderBy('start_time')
                          ->get();
        
        return response()->json([
            'success' => true,
            'data' => $schedules
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'section_id' => 'required|exists:sections,section_id',
            'subject_id' => 'required|exists:subjects,subject_id',
            'teacher_id' => 'required|exists:teachers,teacher_id',
            'day_of_week' => 'required|in:Monday,Tuesday,Wednesday,Thursday,Friday,Saturday',
            'start_time' => 'required|date_format:H:i:s',
            'end_time' => 'required|date_format:H:i:s|after:start_time',
            'room_number' => 'nullable|string|max:20',
            'academic_year' => 'required|string|max:9',
            'semester' => 'nullable|in:First,Second,Summer'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $schedule = ClassSchedule::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Class schedule created successfully',
            'data' => $schedule->load(['section', 'subject', 'teacher'])
        ], 201);
    }

    public function show($id)
    {
        $schedule = ClassSchedule::with(['section', 'subject', 'teacher', 'attendanceRecords'])->find($id);

        if (!$schedule) {
            return response()->json([
                'success' => false,
                'message' => 'Schedule not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $schedule
        ]);
    }

    public function update(Request $request, $id)
    {
        $schedule = ClassSchedule::find($id);

        if (!$schedule) {
            return response()->json([
                'success' => false,
                'message' => 'Schedule not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'section_id' => 'sometimes|required|exists:sections,section_id',
            'subject_id' => 'sometimes|required|exists:subjects,subject_id',
            'teacher_id' => 'sometimes|required|exists:teachers,teacher_id',
            'day_of_week' => 'sometimes|required|in:Monday,Tuesday,Wednesday,Thursday,Friday,Saturday',
            'start_time' => 'sometimes|required|date_format:H:i:s',
            'end_time' => 'sometimes|required|date_format:H:i:s|after:start_time',
            'room_number' => 'nullable|string|max:20',
            'academic_year' => 'sometimes|required|string|max:9',
            'semester' => 'nullable|in:First,Second,Summer'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $schedule->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Schedule updated successfully',
            'data' => $schedule->load(['section', 'subject', 'teacher'])
        ]);
    }

    public function destroy($id)
    {
        $schedule = ClassSchedule::find($id);

        if (!$schedule) {
            return response()->json([
                'success' => false,
                'message' => 'Schedule not found'
            ], 404);
        }

        $schedule->delete();

        return response()->json([
            'success' => true,
            'message' => 'Schedule deleted successfully'
        ]);
    }

    public function archived()
    {
        $schedules = ClassSchedule::onlyTrashed()->with(['section', 'subject', 'teacher'])->orderBy('deleted_at', 'desc')->get();
        return response()->json(['success' => true, 'data' => $schedules]);
    }

    public function restore($id)
    {
        $schedule = ClassSchedule::onlyTrashed()->find($id);
        if (!$schedule) {
            return response()->json(['success' => false, 'message' => 'Archived schedule not found'], 404);
        }
        $schedule->restore();
        return response()->json(['success' => true, 'message' => 'Schedule restored successfully', 'data' => $schedule]);
    }

    public function forceDelete($id)
    {
        $schedule = ClassSchedule::onlyTrashed()->find($id);
        if (!$schedule) {
            return response()->json(['success' => false, 'message' => 'Archived schedule not found'], 404);
        }
        $schedule->forceDelete();
        return response()->json(['success' => true, 'message' => 'Schedule permanently deleted']);
    }
}
