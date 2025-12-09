<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class StudentController extends Controller
{
    /**
     * Display a listing of students
     */
    public function index()
    {
        $students = Student::with(['currentEnrollment.section.schedules.subject'])
                          ->orderBy('last_name', 'asc')
                          ->get();
        
        return response()->json([
            'success' => true,
            'data' => $students
        ]);
    }

    /**
     * Store a newly created student
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'email' => 'required|email|unique:students,email',
            'phone' => 'nullable|regex:/^09[0-9]{9}$/|size:11',
            'date_of_birth' => 'required|date',
            'gender' => 'nullable|in:Male,Female,Other',
            'address' => 'nullable|string',
            'guardian_name' => 'required|string|max:100',
            'guardian_phone' => 'required|regex:/^09[0-9]{9}$/|size:11',
            'guardian_email' => 'nullable|email',
            'enrollment_date' => 'nullable|date',
            'grade_level' => 'required|integer|min:1|max:12',
            'status' => 'nullable|in:active,inactive,graduated,transferred'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Check for duplicate full name
        $existingStudent = Student::where('first_name', $request->first_name)
                                  ->where('last_name', $request->last_name)
                                  ->first();
        if ($existingStudent) {
            return response()->json([
                'success' => false,
                'errors' => ['full_name' => ['A student with this full name already exists.']]
            ], 422);
        }

        // Set status to inactive by default - will be updated when enrollment is approved
        $data = $request->all();
        $data['status'] = 'inactive';
        
        $student = Student::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Student created successfully',
            'data' => $student
        ], 201);
    }

    /**
     * Display the specified student
     */
    public function show($id)
    {
        $student = Student::with(['enrollments.section', 'attendanceRecords'])
                         ->find($id);

        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Student not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $student
        ]);
    }

    /**
     * Update the specified student
     */
    public function update(Request $request, $id)
    {
        $student = Student::find($id);

        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Student not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'first_name' => 'sometimes|required|string|max:50',
            'last_name' => 'sometimes|required|string|max:50',
            'email' => 'sometimes|required|email|unique:students,email,' . $id . ',student_id',
            'phone' => 'nullable|regex:/^09[0-9]{9}$/|size:11',
            'date_of_birth' => 'sometimes|required|date',
            'gender' => 'nullable|in:Male,Female,Other',
            'address' => 'nullable|string',
            'guardian_name' => 'sometimes|required|string|max:100',
            'guardian_phone' => 'sometimes|required|regex:/^09[0-9]{9}$/|size:11',
            'guardian_email' => 'nullable|email',
            'enrollment_date' => 'nullable|date',
            'grade_level' => 'sometimes|required|integer|min:1|max:12',
            'status' => 'nullable|in:active,inactive,graduated,transferred'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Check for duplicate full name (excluding current student)
        if ($request->has('first_name') || $request->has('last_name')) {
            $firstName = $request->first_name ?? $student->first_name;
            $lastName = $request->last_name ?? $student->last_name;
            
            $existingStudent = Student::where('first_name', $firstName)
                                      ->where('last_name', $lastName)
                                      ->where('student_id', '!=', $id)
                                      ->first();
            if ($existingStudent) {
                return response()->json([
                    'success' => false,
                    'errors' => ['full_name' => ['A student with this full name already exists.']]
                ], 422);
            }
        }

        $student->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Student updated successfully',
            'data' => $student
        ]);
    }

    /**
     * Remove the specified student
     */
    public function destroy($id)
    {
        $student = Student::find($id);

        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Student not found'
            ], 404);
        }

        $student->delete();

        return response()->json([
            'success' => true,
            'message' => 'Student deleted successfully'
        ]);
    }

    /**
     * Get students by section
     */
    public function getBySection($sectionId)
    {
        $students = Student::whereHas('enrollments', function ($query) use ($sectionId) {
            $query->where('section_id', $sectionId)
                  ->where('status', 'approved');
        })->with('currentEnrollment')->get();

        return response()->json([
            'success' => true,
            'data' => $students
        ]);
    }

    /**
     * Get all archived students
     */
    public function archived()
    {
        $students = Student::onlyTrashed()
                          ->orderBy('deleted_at', 'desc')
                          ->get();

        return response()->json([
            'success' => true,
            'data' => $students
        ]);
    }

    /**
     * Restore an archived student
     */
    public function restore($id)
    {
        $student = Student::onlyTrashed()->find($id);

        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Archived student not found'
            ], 404);
        }

        $student->restore();

        return response()->json([
            'success' => true,
            'message' => 'Student restored successfully',
            'data' => $student
        ]);
    }

    /**
     * Permanently delete a student
     */
    public function forceDelete($id)
    {
        $student = Student::onlyTrashed()->find($id);

        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Archived student not found'
            ], 404);
        }

        $student->forceDelete();

        return response()->json([
            'success' => true,
            'message' => 'Student permanently deleted'
        ]);
    }
}
