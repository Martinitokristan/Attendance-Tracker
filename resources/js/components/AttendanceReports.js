import React, { useState, useEffect } from "react";
import {
    FaChartBar,
    FaUserCheck,
    FaUserTimes,
    FaUserClock,
    FaCheckCircle,
    FaTrophy,
    FaCalendarAlt,
} from "react-icons/fa";
import "../../sass/components/attendancereports.scss";

const AttendanceReports = () => {
    const [reportType, setReportType] = useState("today");
    const [data, setData] = useState([]);
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedStudent, setSelectedStudent] = useState("");
    const [selectedSection, setSelectedSection] = useState("");
    const [selectedSubject, setSelectedSubject] = useState("");
    const [students, setStudents] = useState([]);
    const [sections, setSections] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [allSubjects, setAllSubjects] = useState([]);
    const [dateRange, setDateRange] = useState({
        start_date: new Date(new Date().setDate(1)).toISOString().split("T")[0],
        end_date: new Date().toISOString().split("T")[0],
    });

    useEffect(() => {
        fetchStudents();
        fetchSections();
        fetchSubjects();
        if (reportType === "today") {
            fetchTodayAttendance();
        }
    }, []);

    const fetchStudents = async () => {
        try {
            const response = await window.axios.get("/api/admin/students");
            setStudents(response.data.data);
        } catch (err) {
            console.error("Failed to fetch students", err);
        }
    };

    const fetchSections = async () => {
        try {
            const response = await window.axios.get("/api/admin/sections");
            setSections(response.data.data);
        } catch (err) {
            console.error("Failed to fetch sections", err);
        }
    };

    const fetchSubjects = async () => {
        try {
            const response = await window.axios.get("/api/admin/subjects");
            setAllSubjects(response.data.data);
            setSubjects(response.data.data);
        } catch (err) {
            console.error("Failed to fetch subjects", err);
        }
    };

    // Filter subjects based on selected section
    useEffect(() => {
        if (selectedSection) {
            // Fetch schedules for the section to get available subjects
            window.axios
                .get("/api/admin/schedules", {
                    params: { section_id: selectedSection },
                })
                .then((response) => {
                    const schedules = response.data.data;
                    const subjectIds = [
                        ...new Set(schedules.map((s) => s.subject_id)),
                    ];
                    const filteredSubjects = allSubjects.filter((subject) =>
                        subjectIds.includes(subject.subject_id)
                    );
                    setSubjects(filteredSubjects);
                    // Reset subject selection if current subject is not in filtered list
                    if (
                        selectedSubject &&
                        !subjectIds.includes(parseInt(selectedSubject))
                    ) {
                        setSelectedSubject("");
                    }
                })
                .catch((err) => {
                    console.error("Failed to fetch section schedules", err);
                });
        } else {
            // Show all subjects when no section is selected
            setSubjects(allSubjects);
        }
    }, [selectedSection, allSubjects]);

    // Auto-refresh attendance when filters change
    useEffect(() => {
        if (reportType === "today") {
            fetchTodayAttendance();
        }
    }, [selectedSection, selectedSubject]);

    const fetchTodayAttendance = async () => {
        try {
            setLoading(true);
            const params = {};
            if (selectedSection) params.section_id = selectedSection;
            if (selectedSubject) params.subject_id = selectedSubject;
            const response = await window.axios.get("/api/admin/attendance", {
                params,
            });
            setData(response.data.data);
            setError(null);
        } catch (err) {
            setError("Failed to fetch today's attendance");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchStudentAttendance = async () => {
        if (!selectedStudent) {
            setError("Please select a student");
            return;
        }

        try {
            setLoading(true);
            const response = await window.axios.get(
                `/api/admin/attendance/student/${selectedStudent}`
            );
            setData(response.data.data);
            setStatistics(response.data.statistics);
            setError(null);
        } catch (err) {
            setError("Failed to fetch student attendance");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchStatistics = async () => {
        try {
            setLoading(true);
            const response = await window.axios.get(
                "/api/admin/attendance/statistics/summary",
                { params: dateRange }
            );
            setStatistics(response.data.data);
            setError(null);
        } catch (err) {
            setError("Failed to fetch statistics");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchPerfectAttendance = async () => {
        try {
            setLoading(true);
            const response = await window.axios.get(
                "/api/admin/attendance/perfect/students",
                { params: dateRange }
            );
            setData(response.data.data);
            setError(null);
        } catch (err) {
            setError("Failed to fetch perfect attendance");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleReportTypeChange = (type) => {
        setReportType(type);
        setData([]);
        setStatistics(null);
        setError(null);

        if (type === "today") {
            fetchTodayAttendance();
        }
    };

    const handleGenerateReport = () => {
        switch (reportType) {
            case "today":
                fetchTodayAttendance();
                break;
            case "student":
                fetchStudentAttendance();
                break;
            case "statistics":
                fetchStatistics();
                break;
            case "perfect":
                fetchPerfectAttendance();
                break;
            default:
                break;
        }
    };

    return (
        <div className="reports-container">
            <div className="reports-header">
                <div className="header-content">
                    <h1>
                        <FaChartBar />
                        Attendance Reports
                    </h1>
                    <p>View and analyze attendance data and statistics</p>
                </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="report-controls">
                <div className="controls-grid">
                    <div className="form-group">
                        <label>
                            <FaChartBar />
                            Report Type
                        </label>
                        <select
                            value={reportType}
                            onChange={(e) =>
                                handleReportTypeChange(e.target.value)
                            }
                        >
                            <option value="today">Today's Attendance</option>
                            <option value="student">
                                Student Attendance History
                            </option>
                            <option value="statistics">
                                Attendance Statistics
                            </option>
                            <option value="perfect">
                                Perfect Attendance Students
                            </option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>
                            <FaUserCheck />
                            Filter by Section
                        </label>
                        <select
                            value={selectedSection}
                            onChange={(e) => {
                                setSelectedSection(e.target.value);
                            }}
                        >
                            <option value="">All Sections</option>
                            {sections.map((section) => (
                                <option
                                    key={section.section_id}
                                    value={section.section_id}
                                >
                                    {section.section_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>
                            <FaChartBar />
                            Filter by Subject
                        </label>
                        <select
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            disabled={selectedSection && subjects.length === 0}
                        >
                            <option value="">
                                {selectedSection && subjects.length === 0
                                    ? "No subjects for this section"
                                    : "All Subjects"}
                            </option>
                            {subjects.map((subject) => (
                                <option
                                    key={subject.subject_id}
                                    value={subject.subject_id}
                                >
                                    {subject.subject_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {reportType === "student" && (
                        <div className="form-group">
                            <label>
                                <FaUserCheck />
                                Select Student
                            </label>
                            <select
                                value={selectedStudent}
                                onChange={(e) =>
                                    setSelectedStudent(e.target.value)
                                }
                            >
                                <option value=""> Select Student </option>
                                {students.map((student) => (
                                    <option
                                        key={student.student_id}
                                        value={student.student_id}
                                    >
                                        {student.first_name} {student.last_name}{" "}
                                        (
                                        {student.grade_level === 1
                                            ? "1st"
                                            : student.grade_level === 2
                                            ? "2nd"
                                            : student.grade_level === 3
                                            ? "3rd"
                                            : `${student.grade_level}th`}{" "}
                                        Year)
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {(reportType === "statistics" ||
                        reportType === "perfect") && (
                        <>
                            <div className="form-group">
                                <label>
                                    <FaCalendarAlt />
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    value={dateRange.start_date}
                                    onChange={(e) =>
                                        setDateRange({
                                            ...dateRange,
                                            start_date: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div className="form-group">
                                <label>
                                    <FaCalendarAlt />
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    value={dateRange.end_date}
                                    onChange={(e) =>
                                        setDateRange({
                                            ...dateRange,
                                            end_date: e.target.value,
                                        })
                                    }
                                />
                            </div>
                        </>
                    )}
                </div>

                <button
                    onClick={handleGenerateReport}
                    disabled={loading}
                    className="btn-generate"
                >
                    <FaChartBar />
                    {loading ? "Loading..." : "Generate Report"}
                </button>
            </div>

            {statistics && (
                <div className="statistics-grid">
                    <div className="stat-card stat-total">
                        <div className="stat-icon">
                            <FaChartBar />
                        </div>
                        <div className="stat-content">
                            <p className="stat-label">Total Records</p>
                            <p className="stat-value">
                                {statistics.total_records || statistics.total}
                            </p>
                        </div>
                    </div>
                    <div className="stat-card stat-present">
                        <div className="stat-icon">
                            <FaUserCheck />
                        </div>
                        <div className="stat-content">
                            <p className="stat-label">Present</p>
                            <p className="stat-value">{statistics.present}</p>
                            <div className="percentage-bar">
                                <div
                                    className="percentage-fill present"
                                    style={{
                                        width: `${
                                            (statistics.present /
                                                (statistics.total_records ||
                                                    statistics.total)) *
                                            100
                                        }%`,
                                    }}
                                ></div>
                            </div>
                        </div>
                    </div>
                    <div className="stat-card stat-absent">
                        <div className="stat-icon">
                            <FaUserTimes />
                        </div>
                        <div className="stat-content">
                            <p className="stat-label">Absent</p>
                            <p className="stat-value">{statistics.absent}</p>
                            <div className="percentage-bar">
                                <div
                                    className="percentage-fill absent"
                                    style={{
                                        width: `${
                                            (statistics.absent /
                                                (statistics.total_records ||
                                                    statistics.total)) *
                                            100
                                        }%`,
                                    }}
                                ></div>
                            </div>
                        </div>
                    </div>
                    <div className="stat-card stat-rate">
                        <div className="stat-icon">
                            <FaTrophy />
                        </div>
                        <div className="stat-content">
                            <p className="stat-label">Attendance Rate</p>
                            <p className="stat-value">
                                {statistics.attendance_rate}%
                            </p>
                            <div className="percentage-bar">
                                <div
                                    className="percentage-fill rate"
                                    style={{
                                        width: `${statistics.attendance_rate}%`,
                                    }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {data.length > 0 && reportType !== "perfect" && (
                <div className="reports-table-container">
                    <table className="reports-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Student</th>
                                <th>Subject</th>
                                <th>Status</th>
                                <th>Time In</th>
                                <th>Remarks</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((record) => {
                                const date = new Date(record.attendance_date);
                                const formattedDate = date.toLocaleDateString(
                                    "en-US",
                                    {
                                        year: "numeric",
                                        month: "short",
                                        day: "numeric",
                                    }
                                );
                                return (
                                    <tr key={record.attendance_id}>
                                        <td>{formattedDate}</td>
                                        <td>
                                            {record.student?.first_name}{" "}
                                            {record.student?.last_name}
                                        </td>
                                        <td>
                                            {record.class_schedule?.subject
                                                ?.subject_name || "N/A"}
                                        </td>
                                        <td>
                                            <span
                                                className={`status-badge ${record.status.toLowerCase()}`}
                                            >
                                                {record.status}
                                            </span>
                                        </td>
                                        <td>{record.time_in || "N/A"}</td>
                                        <td>{record.remarks || "-"}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {data.length > 0 && reportType === "perfect" && (
                <div className="perfect-attendance-container">
                    <div className="perfect-header">
                        <FaTrophy />
                        <h3>Perfect Attendance Students ({data.length})</h3>
                    </div>
                    <table className="reports-table">
                        <thead>
                            <tr>
                                <th>Student ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Year Level</th>
                                <th>Total Classes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((student) => (
                                <tr key={student.student_id}>
                                    <td>{student.student_id}</td>
                                    <td>
                                        <strong>
                                            {student.first_name}{" "}
                                            {student.last_name}
                                        </strong>
                                    </td>
                                    <td>{student.email}</td>
                                    <td>
                                        {student.grade_level === 1
                                            ? "1st"
                                            : student.grade_level === 2
                                            ? "2nd"
                                            : student.grade_level === 3
                                            ? "3rd"
                                            : `${student.grade_level}th`}{" "}
                                        Year
                                    </td>
                                    <td>
                                        <span className="badge-classes">
                                            {student.attendance_records
                                                ?.length || 0}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {!loading && data.length === 0 && statistics === null && (
                <div className="empty-state">
                    <FaChartBar />
                    <p>No data available. Please generate a report.</p>
                </div>
            )}
        </div>
    );
};

export default AttendanceReports;
