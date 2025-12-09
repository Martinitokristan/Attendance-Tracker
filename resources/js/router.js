import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
    BrowserRouter as Router,
    Routes as RouterRoutes,
    Route,
    Navigate,
    useNavigate,
} from "react-router-dom";

// Components
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Analytics from "./components/Analytics";
import StudentList from "./components/StudentList";
import TeacherList from "./components/TeacherList";
import SubjectList from "./components/SubjectList";
import SectionList from "./components/SectionList";
import DepartmentList from "./components/DepartmentList";
import EnrollmentList from "./components/EnrollmentList";
import ScheduleList from "./components/ScheduleList";
import AttendanceMarking from "./components/AttendanceMarking";
import AttendanceReports from "./components/AttendanceReports";
import Archive from "./components/Archive";

// Protected Route Component
function ProtectedRoute({ children }) {
    const [authorized, setAuthorized] = useState(null);

    useEffect(() => {
        window.axios
            .get("/api/admin/user")
            .then(() => setAuthorized(true))
            .catch(() => setAuthorized(false));
    }, []);

    if (authorized === null) return <div>Loading...</div>;
    if (!authorized) return <Navigate to="/login" replace />;
    return children;
}

// Main App Routes
function AppRoutes() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    return (
        <Router>
            <RouterRoutes>
                {/* Public Routes */}
                <Route
                    path="/"
                    element={
                        isLoggedIn ? (
                            <Navigate to="/dashboard" replace />
                        ) : (
                            <Login onLoginSuccess={() => setIsLoggedIn(true)} />
                        )
                    }
                />
                <Route
                    path="/login"
                    element={
                        <Login onLoginSuccess={() => setIsLoggedIn(true)} />
                    }
                />

                {/* Protected Routes - All wrapped in Dashboard layout */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard onLogout={() => setIsLoggedIn(false)}>
                                <Analytics />
                            </Dashboard>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/students"
                    element={
                        <ProtectedRoute>
                            <Dashboard onLogout={() => setIsLoggedIn(false)}>
                                <StudentList />
                            </Dashboard>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/teachers"
                    element={
                        <ProtectedRoute>
                            <Dashboard onLogout={() => setIsLoggedIn(false)}>
                                <TeacherList />
                            </Dashboard>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/subjects"
                    element={
                        <ProtectedRoute>
                            <Dashboard onLogout={() => setIsLoggedIn(false)}>
                                <SubjectList />
                            </Dashboard>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/sections"
                    element={
                        <ProtectedRoute>
                            <Dashboard onLogout={() => setIsLoggedIn(false)}>
                                <SectionList />
                            </Dashboard>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/departments"
                    element={
                        <ProtectedRoute>
                            <Dashboard onLogout={() => setIsLoggedIn(false)}>
                                <DepartmentList />
                            </Dashboard>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/enrollments"
                    element={
                        <ProtectedRoute>
                            <Dashboard onLogout={() => setIsLoggedIn(false)}>
                                <EnrollmentList />
                            </Dashboard>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/schedules"
                    element={
                        <ProtectedRoute>
                            <Dashboard onLogout={() => setIsLoggedIn(false)}>
                                <ScheduleList />
                            </Dashboard>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/attendance/marking"
                    element={
                        <ProtectedRoute>
                            <Dashboard onLogout={() => setIsLoggedIn(false)}>
                                <AttendanceMarking />
                            </Dashboard>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/attendance/reports"
                    element={
                        <ProtectedRoute>
                            <Dashboard onLogout={() => setIsLoggedIn(false)}>
                                <AttendanceReports />
                            </Dashboard>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/archive"
                    element={
                        <ProtectedRoute>
                            <Dashboard onLogout={() => setIsLoggedIn(false)}>
                                <Archive />
                            </Dashboard>
                        </ProtectedRoute>
                    }
                />
            </RouterRoutes>
        </Router>
    );
}

export default AppRoutes;

// Initialize app
const appElement = document.getElementById("app");
if (appElement) {
    const root = createRoot(appElement);
    root.render(<AppRoutes />);
}
