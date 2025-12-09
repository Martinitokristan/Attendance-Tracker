# Attendance Marking Fix

## Issue

Users were unable to mark attendance - no students displayed when selecting a schedule.

## Root Cause

Laravel route conflict: The `apiResource` routes for students were defined BEFORE the specific route `students/section/{sectionId}`. This caused Laravel to interpret `/api/v1/students/section/1` as looking for a student with ID "section" instead of matching the specific route.

## Solution

Moved all specific routes BEFORE their corresponding `apiResource` routes in `routes/api.php`. This ensures Laravel matches the most specific routes first before falling back to resource routes.

### Changed Routes Order:

1. **Students** - Moved section lookup route before apiResource
2. **Teachers** - Moved archived routes before apiResource
3. **Subjects** - Moved archived routes before apiResource
4. **Sections** - Moved archived routes before apiResource
5. **Enrollments** - Moved archived routes before apiResource
6. **Schedules** - Moved archived routes before apiResource
7. **Attendance** - Moved bulk and specific routes before apiResource

## Testing

After this fix:

1. Select a schedule from the dropdown
2. Students enrolled in that schedule's section should display
3. You can now mark attendance for those students

## Additional Notes

-   Ensure students are enrolled in sections via the Enrollment management
-   The attendance marking component fetches students by section_id from the selected schedule
-   If no students appear, verify enrollments exist for that section
