# Admin Authentication Setup Instructions

## Overview

This system now includes complete admin authentication with the following features:

-   Admin login with username/password
-   CSRF token protection
-   Password change functionality
-   Archive management (soft delete/restore/permanent delete)
-   Role-based access control (only authenticated admins can access CRUD operations)

## Setup Steps

### 1. Run Migrations

```bash
php artisan migrate
```

This will create:

-   `admins` table with admin_id, username, password, email
-   Add `deleted_at` column to all main tables for soft deletes

### 2. Seed Admin Account

```bash
php artisan db:seed --class=AdminSeeder
```

This creates the default admin account:

-   **Username:** admin
-   **Password:** admin123
-   **Email:** admin@school.com

### 3. Build Frontend Assets

```bash
npm run dev
```

or for watching changes:

```bash
npm run watch
```

## Features Implemented

### 1. Admin Authentication

-   **Login Page:** Beautiful gradient login form with react-icons
-   **Session Management:** Uses Laravel session with CSRF protection
-   **Auto-check:** Automatically checks if admin is logged in on page load

### 2. Password Management

-   **Change Password:** Modal dialog with current password verification
-   **Validation:** Minimum 6 characters, confirmation required
-   **Security:** Current password must be correct

### 3. Archive System

-   **Soft Delete:** All deletions are soft deletes (recoverable)
-   **Archive Page:** Tabbed interface for all entity types:
    -   Students
    -   Teachers
    -   Subjects
    -   Sections
    -   Enrollments
    -   Schedules
-   **Restore:** One-click restore with confirmation
-   **Permanent Delete:** Two-step confirmation before permanent deletion

### 4. Protected Routes

All CRUD operations now require admin authentication:

-   `/api/v1/students/*` - Protected
-   `/api/v1/teachers/*` - Protected
-   `/api/v1/subjects/*` - Protected
-   `/api/v1/sections/*` - Protected
-   `/api/v1/enrollments/*` - Protected
-   `/api/v1/schedules/*` - Protected
-   `/api/v1/attendance/*` - Protected

### 5. Enhanced Dashboard

-   **Navigation Tabs:** 8 main tabs with react-icons
    -   Mark Attendance
    -   Reports
    -   Students
    -   Teachers (placeholder)
    -   Subjects (placeholder)
    -   Sections (placeholder)
    -   Enrollments (placeholder)
    -   Archive
-   **User Info:** Displays logged-in admin username
-   **Logout Button:** Clears session and returns to login
-   **Change Password:** Quick access from navbar

## API Endpoints

### Authentication

-   `POST /api/v1/admin/login` - Login with username/password
-   `POST /api/v1/admin/logout` - Logout and clear session
-   `GET /api/v1/admin/check` - Check authentication status
-   `POST /api/v1/admin/change-password` - Change admin password (requires auth)

### Archive Endpoints (all require auth)

For each entity (students, teachers, subjects, sections, enrollments, schedules):

-   `GET /api/v1/{entity}/archived/all` - Get all archived items
-   `POST /api/v1/{entity}/{id}/restore` - Restore archived item
-   `DELETE /api/v1/{entity}/{id}/force-delete` - Permanently delete

## Default Admin Credentials

**Important:** Change these credentials after first login!

-   Username: `admin`
-   Password: `admin123`
-   Email: `admin@school.com`

## Security Features

1. **CSRF Protection:** All API requests include CSRF tokens
2. **Session-based Auth:** Uses Laravel's built-in session management
3. **Password Hashing:** All passwords hashed with bcrypt
4. **Middleware Protection:** CheckAdmin middleware on all protected routes
5. **Soft Deletes:** Data never truly deleted unless explicitly forced

## Icons Used (React Icons)

All icons are from `react-icons/fa`:

-   FaUser, FaLock, FaSignInAlt - Login
-   FaKey - Change Password
-   FaSignOutAlt - Logout
-   FaArchive - Archive
-   FaTrashRestore - Restore
-   FaTrash - Delete
-   FaUserGraduate - Students
-   FaChalkboardTeacher - Teachers
-   FaBook - Subjects
-   FaDoorOpen - Sections
-   FaCalendarAlt - Enrollments
-   FaClipboardList - Attendance
-   FaChartBar - Reports

## Troubleshooting

### Cannot login

1. Check if migrations ran: `php artisan migrate:status`
2. Check if admin seeded: Check `admins` table in database
3. Clear cache: `php artisan cache:clear`

### Session issues

1. Check .env SESSION_DRIVER is set to 'file' or 'database'
2. Clear sessions: `php artisan session:flush`
3. Check storage/framework/sessions folder has write permissions

### CSRF token mismatch

1. Check APP_URL in .env matches your development URL
2. Clear config cache: `php artisan config:clear`
3. Make sure cookies are enabled in browser

## Next Steps

After setup:

1. Login with default credentials
2. Change admin password immediately
3. Start adding students, teachers, subjects, etc.
4. Use Archive page to manage deleted items

Enjoy your secure School Attendance System! 🎓
