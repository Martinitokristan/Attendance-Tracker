<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class TeacherController extends Controller
{
    public function index()
    {
        $teachers = Teacher::with('department')
                          ->where('status', 'active')
                          ->orderBy('last_name', 'asc')
                          ->get();
        
        return response()->json([
            'success' => true,
            'data' => $teachers
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'email' => 'required|email|unique:teachers,email',
            'phone' => 'nullable|regex:/^09[0-9]{9}$/',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|in:Male,Female,Other',
            'address' => 'nullable|string',
            'hire_date' => 'required|date',
            'department' => 'nullable|string|max:50',
            'department_id' => 'nullable|exists:departments,department_id',
            'status' => 'nullable|in:active,inactive'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Check for duplicate full name
        $existingTeacher = Teacher::where('first_name', $request->first_name)
                                  ->where('last_name', $request->last_name)
                                  ->first();
        if ($existingTeacher) {
            return response()->json([
                'success' => false,
                'errors' => ['full_name' => ['A teacher with this full name already exists.']]
            ], 422);
        }

        $teacher = Teacher::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Teacher created successfully',
            'data' => $teacher
        ], 201);
    }

    public function show($id)
    {
        $teacher = Teacher::with('classSchedules.subject')->find($id);

        if (!$teacher) {
            return response()->json([
                'success' => false,
                'message' => 'Teacher not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $teacher
        ]);
    }

    public function update(Request $request, $id)
    {
        $teacher = Teacher::find($id);

        if (!$teacher) {
            return response()->json([
                'success' => false,
                'message' => 'Teacher not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'first_name' => 'sometimes|required|string|max:50',
            'last_name' => 'sometimes|required|string|max:50',
            'email' => 'sometimes|required|email|unique:teachers,email,' . $id . ',teacher_id',
            'phone' => 'nullable|regex:/^09[0-9]{9}$/',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|in:Male,Female,Other',
            'address' => 'nullable|string',
            'hire_date' => 'sometimes|required|date',
            'department' => 'nullable|string|max:50',
            'department_id' => 'nullable|exists:departments,department_id',
            'status' => 'nullable|in:active,inactive'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Check for duplicate full name (excluding current teacher)
        if ($request->has('first_name') || $request->has('last_name')) {
            $firstName = $request->first_name ?? $teacher->first_name;
            $lastName = $request->last_name ?? $teacher->last_name;
            
            $existingTeacher = Teacher::where('first_name', $firstName)
                                      ->where('last_name', $lastName)
                                      ->where('teacher_id', '!=', $id)
                                      ->first();
            if ($existingTeacher) {
                return response()->json([
                    'success' => false,
                    'errors' => ['full_name' => ['A teacher with this full name already exists.']]
                ], 422);
            }
        }

        $teacher->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Teacher updated successfully',
            'data' => $teacher
        ]);
    }

    public function destroy($id)
    {
        $teacher = Teacher::find($id);

        if (!$teacher) {
            return response()->json([
                'success' => false,
                'message' => 'Teacher not found'
            ], 404);
        }

        $teacher->delete();

        return response()->json([
            'success' => true,
            'message' => 'Teacher deleted successfully'
        ]);
    }

    public function archived()
    {
        $teachers = Teacher::onlyTrashed()->orderBy('deleted_at', 'desc')->get();
        return response()->json(['success' => true, 'data' => $teachers]);
    }

    public function restore($id)
    {
        $teacher = Teacher::onlyTrashed()->find($id);
        if (!$teacher) {
            return response()->json(['success' => false, 'message' => 'Archived teacher not found'], 404);
        }
        $teacher->restore();
        return response()->json(['success' => true, 'message' => 'Teacher restored successfully', 'data' => $teacher]);
    }

    public function forceDelete($id)
    {
        $teacher = Teacher::onlyTrashed()->find($id);
        if (!$teacher) {
            return response()->json(['success' => false, 'message' => 'Archived teacher not found'], 404);
        }
        $teacher->forceDelete();
        return response()->json(['success' => true, 'message' => 'Teacher permanently deleted']);
    }
}
