# School Attendance Tracking System - Setup Guide

## Overview

A complete CRUD application for managing school attendance with Laravel 7 backend and React frontend.

## Project Structure

```
├── app/
│   ├── Models/                 # Eloquent Models
│   │   ├── Student.php
│   │   ├── Teacher.php
│   │   ├── Subject.php
│   │   ├── Section.php
│   │   ├── ClassSchedule.php
│   │   ├── Enrollment.php
│   │   └── AttendanceRecord.php
│   └── Http/Controllers/API/   # API Controllers
│       ├── StudentController.php
│       ├── TeacherController.php
│       ├── SubjectController.php
│       ├── SectionController.php
│       ├── ClassScheduleController.php
│       └── AttendanceController.php
├── database/migrations/        # Database schema migrations
├── resources/
│   ├── js/
│   │   ├── components/        # React Components
│   │   │   ├── Dashboard.js
│   │   │   ├── StudentList.js
│   │   │   ├── AttendanceMarking.js
│   │   │   └── AttendanceReports.js
│   │   └── services/
│   │       └── api.js         # API service layer
│   └── views/
│       └── attendance.blade.php
└── routes/
    ├── api.php                # API routes
    └── web.php                # Web routes
```

## Installation Steps

### 1. Database Setup

```bash
# Create database
mysql -u root -p
CREATE DATABASE school_attendance;
exit;
```

### 2. Configure Environment

```bash
# Copy environment file
cp .env.example .env

# Update database credentials in .env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=school_attendance
DB_USERNAME=root
DB_PASSWORD=your_password
```

### 3. Install Dependencies

```bash
# Install PHP dependencies
composer install

# Install Node dependencies
npm install

# Install React and required packages
npm install react react-dom axios
```

### 4. Run Migrations

```bash
# Run database migrations
php artisan migrate
```

### 5. Build Frontend Assets

```bash
# Development build
npm run dev

# Production build
npm run prod

# Watch for changes (development)
npm run watch
```

### 6. Start Development Server

```bash
# Start Laravel development server
php artisan serve

# In another terminal, start frontend build watcher
npm run watch
```

### 7. Access the Application

-   **Main App:** http://localhost:8000/attendance
-   **API Base URL:** http://localhost:8000/api/v1

## API Endpoints

### Students

-   `GET /api/v1/students` - Get all students
-   `POST /api/v1/students` - Create student
-   `GET /api/v1/students/{id}` - Get student by ID
-   `PUT /api/v1/students/{id}` - Update student
-   `DELETE /api/v1/students/{id}` - Delete student
-   `GET /api/v1/students/section/{sectionId}` - Get students by section

### Teachers

-   `GET /api/v1/teachers` - Get all teachers
-   `POST /api/v1/teachers` - Create teacher
-   `GET /api/v1/teachers/{id}` - Get teacher by ID
-   `PUT /api/v1/teachers/{id}` - Update teacher
-   `DELETE /api/v1/teachers/{id}` - Delete teacher

### Subjects

-   `GET /api/v1/subjects` - Get all subjects
-   `POST /api/v1/subjects` - Create subject
-   `GET /api/v1/subjects/{id}` - Get subject by ID
-   `PUT /api/v1/subjects/{id}` - Update subject
-   `DELETE /api/v1/subjects/{id}` - Delete subject

### Sections

-   `GET /api/v1/sections` - Get all sections
-   `POST /api/v1/sections` - Create section
-   `GET /api/v1/sections/{id}` - Get section by ID
-   `PUT /api/v1/sections/{id}` - Update section
-   `DELETE /api/v1/sections/{id}` - Delete section

### Class Schedules

-   `GET /api/v1/schedules` - Get all schedules
-   `POST /api/v1/schedules` - Create schedule
-   `GET /api/v1/schedules/{id}` - Get schedule by ID
-   `PUT /api/v1/schedules/{id}` - Update schedule
-   `DELETE /api/v1/schedules/{id}` - Delete schedule

### Attendance

-   `GET /api/v1/attendance` - Get all attendance records
-   `POST /api/v1/attendance` - Mark attendance
-   `POST /api/v1/attendance/bulk` - Bulk mark attendance
-   `GET /api/v1/attendance/today/all` - Get today's attendance
-   `GET /api/v1/attendance/student/{studentId}` - Get student attendance
-   `GET /api/v1/attendance/schedule/{scheduleId}` - Get attendance by schedule
-   `GET /api/v1/attendance/statistics/summary` - Get statistics
-   `GET /api/v1/attendance/perfect/students` - Get perfect attendance students
-   `PUT /api/v1/attendance/{id}` - Update attendance
-   `DELETE /api/v1/attendance/{id}` - Delete attendance

## React Components

### Dashboard

Main navigation and layout component.

### StudentList

Complete CRUD interface for managing students with form validation.

### AttendanceMarking

Interface for teachers to mark attendance for classes with bulk operations.

### AttendanceReports

Generate various attendance reports:

-   Today's attendance
-   Student attendance history
-   Attendance statistics
-   Perfect attendance students

## Database Schema

### Tables Created

1. **teachers** - Teacher information
2. **subjects** - Subject details
3. **sections** - Class sections
4. **students** - Student information
5. **enrollments** - Student-section relationships
6. **class_schedules** - Class scheduling
7. **attendance_records** - Attendance tracking

## Features

### ✅ Complete CRUD Operations

-   Students, Teachers, Subjects, Sections, Schedules
-   Full validation on both frontend and backend

### ✅ Attendance Management

-   Mark attendance individually or in bulk
-   Multiple status types (Present, Absent, Late, Excused)
-   Time tracking for late arrivals
-   Optional remarks for each record

### ✅ Reporting

-   Real-time attendance reports
-   Student-wise attendance history
-   Statistical summaries
-   Perfect attendance tracking

### ✅ Data Integrity

-   Foreign key constraints
-   Unique constraints
-   Validation rules
-   Error handling

## Development Notes

### No Seeders

This system works with real database data. No seeders are included - all data is managed through the CRUD interfaces.

### API Response Format

```json
{
    "success": true,
    "data": [...],
    "message": "Operation successful"
}
```

### Error Handling

```json
{
    "success": false,
    "message": "Error message",
    "errors": {...}
}
```

## Troubleshooting

### CORS Issues

If you encounter CORS errors, update `config/cors.php`:

```php
'paths' => ['api/*'],
'allowed_origins' => ['*'],
```

### Mix Manifest Error

```bash
npm run dev
```

### Migration Errors

```bash
php artisan migrate:fresh
```

## Next Steps

1. **Authentication:** Add Laravel Sanctum for API authentication
2. **Authorization:** Implement role-based access control
3. **Notifications:** Add email/SMS notifications for absences
4. **Export:** Add PDF/Excel export functionality
5. **Dashboard:** Create analytics dashboard with charts

## Technologies Used

-   **Backend:** Laravel 7, MySQL
-   **Frontend:** React 17, Axios
-   **Styling:** Tailwind CSS
-   **Build Tool:** Laravel Mix

---

For detailed documentation, see `SCHOOL_ATTENDANCE_SYSTEM.md`
