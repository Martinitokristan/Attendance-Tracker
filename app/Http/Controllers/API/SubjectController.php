<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SubjectController extends Controller
{
    public function index()
    {
        $subjects = Subject::orderBy('subject_code', 'asc')->get();
        
        return response()->json([
            'success' => true,
            'data' => $subjects
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'subject_code' => 'required|string|max:20|unique:subjects,subject_code',
            'subject_name' => 'required|string|max:100',
            'description' => 'nullable|string',
            'credits' => 'nullable|integer|min:1',
            'department_id' => 'nullable|exists:departments,department_id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $subject = Subject::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Subject created successfully',
            'data' => $subject
        ], 201);
    }

    public function show($id)
    {
        $subject = Subject::with('classSchedules.teacher')->find($id);

        if (!$subject) {
            return response()->json([
                'success' => false,
                'message' => 'Subject not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $subject
        ]);
    }

    public function update(Request $request, $id)
    {
        $subject = Subject::find($id);

        if (!$subject) {
            return response()->json([
                'success' => false,
                'message' => 'Subject not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'subject_code' => 'sometimes|required|string|max:20|unique:subjects,subject_code,' . $id . ',subject_id',
            'subject_name' => 'sometimes|required|string|max:100',
            'description' => 'nullable|string',
            'credits' => 'nullable|integer|min:1',
            'department_id' => 'nullable|exists:departments,department_id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $subject->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Subject updated successfully',
            'data' => $subject
        ]);
    }

    public function destroy($id)
    {
        $subject = Subject::find($id);

        if (!$subject) {
            return response()->json([
                'success' => false,
                'message' => 'Subject not found'
            ], 404);
        }

        $subject->delete();

        return response()->json([
            'success' => true,
            'message' => 'Subject deleted successfully'
        ]);
    }

    public function archived()
    {
        $subjects = Subject::onlyTrashed()->orderBy('deleted_at', 'desc')->get();
        return response()->json(['success' => true, 'data' => $subjects]);
    }

    public function restore($id)
    {
        $subject = Subject::onlyTrashed()->find($id);
        if (!$subject) {
            return response()->json(['success' => false, 'message' => 'Archived subject not found'], 404);
        }
        $subject->restore();
        return response()->json(['success' => true, 'message' => 'Subject restored successfully', 'data' => $subject]);
    }

    public function forceDelete($id)
    {
        $subject = Subject::onlyTrashed()->find($id);
        if (!$subject) {
            return response()->json(['success' => false, 'message' => 'Archived subject not found'], 404);
        }
        $subject->forceDelete();
        return response()->json(['success' => true, 'message' => 'Subject permanently deleted']);
    }
}
