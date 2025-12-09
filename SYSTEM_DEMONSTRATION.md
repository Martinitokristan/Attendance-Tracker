# TAMSI System Demonstration Guide

## Teacher & Attendance Management System with Integrated Students

---

## 🎯 System Overview

**TAMSI** is a full-stack web application built with:

-   **Backend**: Laravel 7 (PHP)
-   **Frontend**: React 17 with React Router v6
-   **Styling**: Component-based SCSS architecture
-   **Icons**: React Icons (Font Awesome)
-   **Database**: MySQL with soft deletes
-   **Authentication**: Session-based admin authentication with CSRF protection

---

## 📁 Project Structure

### Component-Based SCSS Architecture

Each React component has its own dedicated SCSS file:

```
resources/
├── js/
│   └── components/
│       ├── Login.js                    → imports login.scss
│       ├── Dashboard.js                → imports dashboard.scss
│       ├── StudentList.js              → imports studentlist.scss
│       ├── AttendanceMarking.js        → imports attendancemarking.scss
│       ├── AttendanceReports.js        → imports attendancereports.scss
│       ├── Archive.js                  → imports archive.scss
│       └── ChangePassword.js           → imports changepassword.scss
│
└── sass/
    └── components/
        ├── login.scss                  ✨ Modern gradient login page
        ├── dashboard.scss              ✨ Sidebar navigation layout
        ├── studentlist.scss            ✨ Modern table with animations
        ├── attendancemarking.scss      ✨ Interactive attendance marking
        ├── attendancereports.scss      ✨ Statistics cards & reports
        ├── archive.scss                ✨ Tabbed archive interface
        └── changepassword.scss         ✨ Modal with smooth animations
```

---

## 🚀 How to Start the System

### 1. **Start Apache & MySQL** (XAMPP)

```powershell
# Start XAMPP Control Panel and enable:
- Apache (port 80)
- MySQL (port 3306)
```

### 2. **Start Laravel Development Server**

```powershell
php artisan serve
# Server runs at: http://127.0.0.1:8000
```

### 3. **Compile Frontend Assets** (if making changes)

```powershell
npm run dev          # One-time compilation
# OR
npm run watch        # Watch for changes
```

---

## 🔐 Authentication Flow

### Default Admin Credentials

```
Username: admin
Password: admin123
```

### Login Process

1. **Navigate to**: `http://127.0.0.1:8000`
2. **See**: Beautiful gradient login page with animated card
3. **Enter credentials** and click "Sign In"
4. **Backend validates**:
    - CSRF token check
    - Password verification with bcrypt
    - Session creation
5. **Redirect to**: Dashboard with sidebar navigation

### Login Features

-   Gradient purple background with rotating animation
-   Modern white card with shadow effects
-   Form validation with error messages
-   Loading spinner during authentication
-   Smooth fade-in animations
-   Responsive mobile design

**File**: `Login.js` + `login.scss`

---

## 📊 Dashboard Layout

### Sidebar Navigation (Dark Theme)

-   **Fixed 280px width** on desktop
-   **Dark gradient** background (gray-900 → gray-800)
-   **Smooth hover effects** on menu items
-   **Active state** with gradient highlight
-   **Mobile responsive** - slides off-screen, toggle button appears

### Menu Items

1. 🎓 **Students** - Manage student records
2. ✅ **Mark Attendance** - Record daily attendance
3. 📈 **Reports** - View attendance statistics
4. 📦 **Archive** - Restore or permanently delete records

### Admin Section (Sidebar Footer)

-   **Avatar circle** with gradient background
-   **Admin name** and role display
-   **Change Password** button
-   **Logout** button (red accent)

### Main Content Area

-   **Header bar** with page title
-   **Content section** with appropriate padding
-   **Responsive grid layouts**

**Files**: `Dashboard.js` + `dashboard.scss`

---

## 👨‍🎓 Student Management

### Features

1. **View All Students** - Modern table with hover effects
2. **Add New Student** - Modal form with validation
3. **Edit Student** - Update existing records
4. **Delete Student** - Soft delete (moves to archive)
5. **Search** - Real-time search box
6. **Statistics Cards** - Total students count with animated icons

### Student Form Fields

-   First Name & Last Name
-   Email & Phone
-   Date of Birth & Gender
-   Address
-   Guardian Name, Phone, Email
-   Enrollment Date
-   Grade Level
-   Status (Active/Inactive)

### UI Elements

-   **Stat cards** with gradient top borders
-   **Modern table** with smooth row hover
-   **Action buttons** with gradient backgrounds
-   **Modal overlay** with backdrop blur
-   **Form inputs** with focus ring effects
-   **Loading states** with animated spinners

**Files**: `StudentList.js` + `studentlist.scss`

**API Endpoints**:

```
GET    /api/v1/students          - List all students
POST   /api/v1/students          - Create new student
PUT    /api/v1/students/{id}     - Update student
DELETE /api/v1/students/{id}     - Soft delete student
```

---

## ✅ Attendance Marking

### Workflow

1. **Select Schedule**

    - Choose Subject, Section, Class Schedule
    - Load enrolled students automatically

2. **Mark Attendance**

    - Each student card shows:
        - Student name & ID
        - Three status buttons: Present, Absent, Late
    - **Bulk Actions**: Mark all as Present/Absent/Late
    - Visual feedback with active state (gradient background)

3. **Submit Attendance**
    - Save all records with one click
    - Success notification with animation
    - Auto-refresh after submission

### UI Features

-   **Class selector** - Grid layout with dropdowns
-   **Student cards** - Modern cards in responsive grid
-   **Status buttons** - Toggle with gradient active states
-   **Bulk action bar** - Quick mark all functionality
-   **Loading states** - Spinner during API calls

**Files**: `AttendanceMarking.js` + `attendancemarking.scss`

**API Endpoints**:

```
POST /api/v1/attendance/mark     - Submit attendance records
GET  /api/v1/students            - Get students by enrollment
GET  /api/v1/class-schedules     - Get available schedules
```

---

## 📈 Attendance Reports

### Report Types

1. **Today's Attendance**

    - All attendance records for current day
    - Real-time statistics

2. **Student History**

    - Select student from dropdown
    - Date range selector
    - Complete attendance history

3. **Date Range Report**
    - Custom start and end dates
    - Aggregated statistics

### Statistics Cards

-   **Total Students** - Count with icon
-   **Present** - Green gradient with percentage bar
-   **Absent** - Red gradient with percentage bar
-   **Late** - Orange gradient with percentage bar

### Report Table

-   Student name
-   Date
-   Status badge (color-coded)
-   Time recorded
-   Notes

### UI Features

-   **Control panel** - Grid layout for filters
-   **Statistics cards** - Animated on hover
-   **Percentage bars** - Smooth width transitions
-   **Status badges** - Gradient pill shapes
-   **Modern table** - Sticky header, smooth scrolling

**Files**: `AttendanceReports.js` + `attendancereports.scss`

**API Endpoints**:

```
GET /api/v1/attendance/today                    - Today's attendance
GET /api/v1/attendance/student/{id}             - Student history
GET /api/v1/attendance/date-range               - Date range report
```

---

## 📦 Archive Management

### Features

**Tabbed Interface** for different resource types:

-   🎓 Students
-   👨‍🏫 Teachers
-   📚 Subjects
-   🚪 Sections
-   📋 Enrollments
-   📅 Schedules

### Actions Per Item

1. **Restore** 🔄

    - Returns deleted item to active records
    - Green gradient button

2. **Delete Permanently** 🗑️
    - Removes from database forever
    - Red gradient button
    - Requires confirmation

### UI Features

-   **Tab navigation** - Underline active indicator
-   **Empty states** - Icon with message when no archived items
-   **Action buttons** - Appear on row hover
-   **Loading states** - Spinner during operations
-   **Smooth transitions** - Fade in/out animations

**Files**: `Archive.js` + `archive.scss`

**API Endpoints**:

```
GET    /api/v1/students/archived              - List archived students
PUT    /api/v1/students/{id}/restore          - Restore student
DELETE /api/v1/students/{id}/force-delete     - Permanent delete
# (Similar endpoints for teachers, subjects, sections, enrollments, schedules)
```

---

## 🔑 Change Password

### Modal Features

-   **Overlay** with backdrop blur
-   **Slide-up animation** on open
-   **Form fields**:
    -   Current Password
    -   New Password
    -   Confirm New Password
-   **Validation**:
    -   Current password verification
    -   Password match confirmation
    -   Minimum length requirements
-   **Success/Error alerts** with shake animation

### UI Elements

-   **Close button** - Top-right corner
-   **Icon labels** - Lock icons for fields
-   **Button group** - Submit (gradient) & Cancel (gray)
-   **Loading state** - Spinner on submit button

**Files**: `ChangePassword.js` + `changepassword.scss`

**API Endpoint**:

```
POST /api/v1/admin/change-password
```

---

## 🎨 Styling Architecture Highlights

### Each Component SCSS Includes:

1. **Color Variables**

    - Primary: Indigo (#4f46e5, #667eea)
    - Success: Green (#10b981)
    - Danger: Red (#ef4444)
    - Warning: Orange (#f59e0b)
    - Gradients: 135deg linear gradients

2. **Animations**

    ```scss
    @keyframes fadeIn { ... }
    @keyframes slideIn { ... }
    @keyframes spin { ... }
    @keyframes shake { ... }
    ```

3. **Component Classes**

    - Container layouts
    - Card components
    - Button variants
    - Form elements
    - Table styles
    - Modal overlays

4. **Responsive Design**
    ```scss
    @media (max-width: 1024px) { ... }
    @media (max-width: 768px) { ... }
    @media (max-width: 640px) { ... }
    ```

---

## 🔄 Data Flow Example

### Creating a New Student

```
┌─────────────────────┐
│  StudentList.js     │
│  ┌───────────────┐  │
│  │ Click "Add"   │  │
│  └───────┬───────┘  │
│          │          │
│  ┌───────▼───────┐  │
│  │ Show Modal    │  │
│  │ with Form     │  │
│  └───────┬───────┘  │
│          │          │
│  ┌───────▼───────┐  │
│  │ Fill Data &   │  │
│  │ Submit        │  │
│  └───────┬───────┘  │
└──────────┼──────────┘
           │
           ▼
   ┌───────────────────┐
   │  axios POST       │
   │  /api/v1/students │
   └───────┬───────────┘
           │
           ▼
   ┌────────────────────────┐
   │  CheckAdmin Middleware │
   │  - Verify session      │
   │  - Check CSRF token    │
   └───────┬────────────────┘
           │
           ▼
   ┌─────────────────────────┐
   │  StudentController      │
   │  - Validate data        │
   │  - Create student       │
   │  - Return JSON response │
   └───────┬─────────────────┘
           │
           ▼
   ┌───────────────────┐
   │  MySQL Database   │
   │  INSERT INTO      │
   │  students table   │
   └───────┬───────────┘
           │
           ▼
   ┌───────────────────┐
   │  Response to      │
   │  Frontend         │
   │  { success: true  │
   │    data: {...} }  │
   └───────┬───────────┘
           │
           ▼
   ┌─────────────────────┐
   │  StudentList.js     │
   │  - Close modal      │
   │  - Refresh list     │
   │  - Show in table    │
   └─────────────────────┘
```

---

## 🛡️ Security Features

1. **CSRF Protection**

    - Token fetched on login
    - Sent with every API request
    - Validated by Laravel middleware

2. **Session-Based Auth**

    - Admin guard configuration
    - Middleware protects all CRUD routes
    - 401 response on unauthorized access

3. **Password Hashing**

    - Bcrypt algorithm
    - Salt rounds configured in Laravel

4. **Soft Deletes**
    - Data never truly lost immediately
    - Can be restored from archive
    - Permanent delete requires explicit action

---

## 📱 Responsive Design

### Desktop (> 1024px)

-   Full sidebar visible (280px)
-   Multi-column grids
-   Spacious padding
-   Hover effects enabled

### Tablet (768px - 1024px)

-   Sidebar collapses
-   2-column grids
-   Adjusted spacing

### Mobile (< 768px)

-   Hamburger menu
-   Sidebar slides from left
-   Single column layouts
-   Mobile-optimized forms
-   Touch-friendly buttons (48px+ height)

---

## 🎯 Key Features Summary

✅ **Organized SCSS** - One file per component  
✅ **Direct imports** - Import SCSS in JS files  
✅ **Modern UI** - Gradients, animations, shadows  
✅ **Responsive** - Mobile-first design  
✅ **Icons** - React Icons throughout  
✅ **Soft deletes** - Archive & restore functionality  
✅ **Session auth** - Secure admin access  
✅ **CSRF protection** - Token-based security  
✅ **Loading states** - Spinners and feedback  
✅ **Error handling** - User-friendly messages

---

## 🧪 Testing the System

### 1. Login Test

```
URL: http://127.0.0.1:8000
Credentials: admin / admin123
Expected: Redirect to dashboard with sidebar
```

### 2. Add Student Test

```
1. Click "Students" in sidebar
2. Click "Add Student" button
3. Fill form with test data
4. Click "Save"
Expected: Student appears in table, modal closes
```

### 3. Mark Attendance Test

```
1. Click "Mark Attendance"
2. Select a class schedule
3. Click "Load Students"
4. Mark students as Present/Absent/Late
5. Click "Save Attendance"
Expected: Success message, form resets
```

### 4. View Reports Test

```
1. Click "Reports"
2. Select "Today" report
3. Click "Generate Report"
Expected: Table with today's attendance + statistics
```

### 5. Archive Test

```
1. Delete a student from Students page
2. Click "Archive" in sidebar
3. Click "Students" tab
4. Click "Restore" on deleted student
Expected: Student returns to active list
```

---

## 🔧 Customization Guide

### Changing Colors

Edit SCSS variables in component files:

```scss
// Example: login.scss
$primary: #667eea; // Change to your brand color
$secondary: #764ba2; // Secondary color
```

### Adding New Features

1. Create new React component in `resources/js/components/`
2. Create matching SCSS file in `resources/sass/components/`
3. Import SCSS at top of JS file
4. Add route in `Dashboard.js` sidebar menu
5. Run `npm run dev` to compile

### Modifying Animations

```scss
// Adjust timing and easing
.fade-in {
    animation: fadeIn 0.5s ease-out; // Change duration/easing
}
```

---

## 📝 Database Schema

### admins

-   admin_id (PK)
-   username
-   password (bcrypt)
-   email
-   created_at, updated_at

### students

-   student_id (PK)
-   first_name, last_name
-   email, phone
-   date_of_birth, gender
-   address
-   guardian details
-   enrollment_date, grade_level
-   status
-   deleted_at (soft delete)
-   created_at, updated_at

### attendance_records

-   attendance_id (PK)
-   student_id (FK)
-   schedule_id (FK)
-   date
-   status (Present/Absent/Late)
-   notes
-   recorded_by (admin_id)
-   deleted_at
-   created_at, updated_at

---

## 🎉 Conclusion

Your TAMSI system is now fully functional with:

-   ✨ Modern, component-based SCSS architecture
-   📱 Responsive design for all devices
-   🎨 Beautiful UI with gradients and animations
-   🔐 Secure authentication system
-   📊 Complete CRUD operations
-   📦 Archive & restore functionality
-   📈 Attendance reporting

All assets are compiled and ready to use!

**Run**: `php artisan serve` and visit `http://127.0.0.1:8000` to see it in action! 🚀
