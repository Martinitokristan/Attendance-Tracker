<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Section;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SectionController extends Controller
{
    public function index()
    {
        $sections = Section::with('classSchedules.subject')
                          ->orderBy('grade_level', 'asc')
                          ->orderBy('section_name', 'asc')
                          ->get();
        
        return response()->json([
            'success' => true,
            'data' => $sections
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'section_name' => 'required|string|max:50',
            'grade_level' => 'required|integer|min:1|max:12',
            'room_number' => 'nullable|string|max:20',
            'capacity' => 'nullable|integer|min:1',
            'academic_year' => 'required|string|max:9',
            'department_id' => 'nullable|exists:departments,department_id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $section = Section::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Section created successfully',
            'data' => $section
        ], 201);
    }

    public function show($id)
    {
        $section = Section::with(['students', 'classSchedules.subject', 'classSchedules.teacher'])->find($id);

        if (!$section) {
            return response()->json([
                'success' => false,
                'message' => 'Section not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $section
        ]);
    }

    public function update(Request $request, $id)
    {
        $section = Section::find($id);

        if (!$section) {
            return response()->json([
                'success' => false,
                'message' => 'Section not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'section_name' => 'sometimes|required|string|max:50',
            'grade_level' => 'sometimes|required|integer|min:1|max:12',
            'room_number' => 'nullable|string|max:20',
            'capacity' => 'nullable|integer|min:1',
            'academic_year' => 'sometimes|required|string|max:9',
            'department_id' => 'nullable|exists:departments,department_id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $section->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Section updated successfully',
            'data' => $section
        ]);
    }

    public function destroy($id)
    {
        $section = Section::find($id);

        if (!$section) {
            return response()->json([
                'success' => false,
                'message' => 'Section not found'
            ], 404);
        }

        $section->delete();

        return response()->json([
            'success' => true,
            'message' => 'Section deleted successfully'
        ]);
    }

    public function archived()
    {
        $sections = Section::onlyTrashed()->orderBy('deleted_at', 'desc')->get();
        return response()->json(['success' => true, 'data' => $sections]);
    }

    public function restore($id)
    {
        $section = Section::onlyTrashed()->find($id);
        if (!$section) {
            return response()->json(['success' => false, 'message' => 'Archived section not found'], 404);
        }
        $section->restore();
        return response()->json(['success' => true, 'message' => 'Section restored successfully', 'data' => $section]);
    }

    public function forceDelete($id)
    {
        $section = Section::onlyTrashed()->find($id);
        if (!$section) {
            return response()->json(['success' => false, 'message' => 'Archived section not found'], 404);
        }
        $section->forceDelete();
        return response()->json(['success' => true, 'message' => 'Section permanently deleted']);
    }
}
