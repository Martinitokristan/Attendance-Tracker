<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class EnrollmentController extends Controller
{
    public function index()
    {
        $enrollments = Enrollment::with(['student', 'section'])->get();
        return response()->json(['success' => true, 'data' => $enrollments]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'student_id' => 'required|exists:students,student_id',
            'section_id' => 'nullable|exists:sections,section_id',
            'academic_year' => 'required|string|max:9',
            'semester' => 'required|in:First,Second,Summer',
            'enrollment_date' => 'required|date',
            'status' => 'nullable|in:active,dropped,completed,pending,approved',
            'notes' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $enrollment = Enrollment::create($request->all());
        
        // Update student status based on enrollment status
        if ($enrollment->student) {
            if ($request->status === 'approved') {
                $enrollment->student->update(['status' => 'active']);
            } elseif ($request->status === 'pending') {
                $enrollment->student->update(['status' => 'inactive']);
            }
        }
        
        return response()->json(['success' => true, 'message' => 'Enrollment created successfully', 'data' => $enrollment], 201);
    }

    public function show($id)
    {
        $enrollment = Enrollment::with(['student', 'section'])->find($id);
        if (!$enrollment) {
            return response()->json(['success' => false, 'message' => 'Enrollment not found'], 404);
        }
        return response()->json(['success' => true, 'data' => $enrollment]);
    }

    public function update(Request $request, $id)
    {
        $enrollment = Enrollment::find($id);
        if (!$enrollment) {
            return response()->json(['success' => false, 'message' => 'Enrollment not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'student_id' => 'sometimes|required|exists:students,student_id',
            'section_id' => 'nullable|exists:sections,section_id',
            'academic_year' => 'sometimes|required|string|max:9',
            'semester' => 'sometimes|required|in:First,Second,Summer',
            'enrollment_date' => 'sometimes|required|date',
            'status' => 'nullable|in:active,dropped,completed,pending,approved',
            'notes' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $enrollment->update($request->all());
        
        // Update student status based on enrollment status
        if ($enrollment->student) {
            if ($request->status === 'approved') {
                $enrollment->student->update(['status' => 'active']);
            } elseif ($request->status === 'pending') {
                $enrollment->student->update(['status' => 'inactive']);
            }
        }
        
        return response()->json(['success' => true, 'message' => 'Enrollment updated successfully', 'data' => $enrollment]);
    }

    public function destroy($id)
    {
        $enrollment = Enrollment::find($id);
        if (!$enrollment) {
            return response()->json(['success' => false, 'message' => 'Enrollment not found'], 404);
        }
        $enrollment->delete();
        return response()->json(['success' => true, 'message' => 'Enrollment deleted successfully']);
    }

    public function archived()
    {
        $enrollments = Enrollment::onlyTrashed()->with(['student', 'section'])->orderBy('deleted_at', 'desc')->get();
        return response()->json(['success' => true, 'data' => $enrollments]);
    }

    public function restore($id)
    {
        $enrollment = Enrollment::onlyTrashed()->find($id);
        if (!$enrollment) {
            return response()->json(['success' => false, 'message' => 'Archived enrollment not found'], 404);
        }
        $enrollment->restore();
        return response()->json(['success' => true, 'message' => 'Enrollment restored successfully', 'data' => $enrollment]);
    }

    public function forceDelete($id)
    {
        $enrollment = Enrollment::onlyTrashed()->find($id);
        if (!$enrollment) {
            return response()->json(['success' => false, 'message' => 'Archived enrollment not found'], 404);
        }
        $enrollment->forceDelete();
        return response()->json(['success' => true, 'message' => 'Enrollment permanently deleted']);
    }
}
