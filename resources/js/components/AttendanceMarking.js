import React, { useState, useEffect } from "react";
import {
    FaClipboardCheck,
    FaUserCheck,
    FaUserTimes,
    FaUserClock,
    FaCheckCircle,
    FaTimesCircle,
    FaEdit,
    FaCheck,
    FaTimes,
} from "react-icons/fa";
import "../../sass/components/attendancemarking.scss";

const AttendanceMarking = () => {
    const [sections, setSections] = useState([]);
    const [selectedSection, setSelectedSection] = useState("");
    const [schedules, setSchedules] = useState([]);
    const [filteredSchedules, setFilteredSchedules] = useState([]);
    const [selectedSchedule, setSelectedSchedule] = useState(null);
    const [students, setStudents] = useState([]);
    const [attendanceDate, setAttendanceDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    const [teacherId, setTeacherId] = useState(1); // This should come from auth
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [attendanceRecords, setAttendanceRecords] = useState({});
    const [editingTimeFor, setEditingTimeFor] = useState(null);
    const [tempTimeValue, setTempTimeValue] = useState("");

    useEffect(() => {
        fetchSections();
        fetchSchedules();
    }, []);

    useEffect(() => {
        // Filter schedules by selected section
        if (selectedSection) {
            const filtered = schedules.filter(
                (schedule) => schedule.section_id == selectedSection
            );
            setFilteredSchedules(filtered);
        } else {
            setFilteredSchedules(schedules);
        }
        // Reset selected schedule when section changes
        setSelectedSchedule(null);
        setStudents([]);
    }, [selectedSection, schedules]);

    const fetchSections = async () => {
        try {
            const response = await window.axios.get("/api/admin/sections");
            setSections(response.data.data);
        } catch (err) {
            console.error("Section fetch error:", err);
        }
    };

    const fetchSchedules = async () => {
        try {
            const response = await window.axios.get("/api/admin/schedules");
            console.log("Schedules response:", response.data);
            setSchedules(response.data.data);
        } catch (err) {
            console.error("Schedule fetch error:", err);
            setError("Failed to fetch schedules");
        }
    };

    const handleScheduleChange = async (scheduleId) => {
        if (!scheduleId) {
            setSelectedSchedule(null);
            setStudents([]);
            return;
        }

        const schedule = schedules.find((s) => s.schedule_id == scheduleId);
        console.log("Selected schedule:", schedule);
        console.log("Section ID:", schedule?.section_id);
        setSelectedSchedule(schedule);

        try {
            setLoading(true);
            console.log("Fetching students for section:", schedule.section_id);
            const response = await window.axios.get(
                `/api/admin/students/section/${schedule.section_id}`
            );
            console.log("Students response:", response.data);
            setStudents(response.data.data);

            // Initialize attendance records with 'Present' as default
            const initialRecords = {};
            const currentTime = new Date().toTimeString().substring(0, 5); // Get HH:MM format
            response.data.data.forEach((student) => {
                initialRecords[student.student_id] = {
                    status: "Present",
                    time_in: currentTime,
                    remarks: "",
                };
            });
            setAttendanceRecords(initialRecords);
            setError(null);
        } catch (err) {
            setError("Failed to fetch students");
            console.error("Student fetch error:", err);
            console.error("Error response:", err.response);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = (studentId, field, value) => {
        setAttendanceRecords((prev) => {
            const updatedRecord = {
                ...prev[studentId],
                [field]: value,
            };

            // Clear time_in if status is being changed to Absent or Excused
            if (
                field === "status" &&
                (value === "Absent" || value === "Excused")
            ) {
                updatedRecord.time_in = null;
            }

            return {
                ...prev,
                [studentId]: updatedRecord,
            };
        });
    };

    const handleEditTime = (studentId) => {
        setEditingTimeFor(studentId);
        setTempTimeValue(attendanceRecords[studentId]?.time_in || "");
    };

    const handleTimeConfirm = (studentId) => {
        handleStatusChange(studentId, "time_in", tempTimeValue);
        setEditingTimeFor(null);
        setTempTimeValue("");
    };

    const handleTimeCancel = () => {
        setEditingTimeFor(null);
        setTempTimeValue("");
    };

    const handleMarkAll = (status) => {
        const updatedRecords = {};
        const currentTime = new Date().toTimeString().substring(0, 5); // Get HH:MM format
        students.forEach((student) => {
            updatedRecords[student.student_id] = {
                status: status,
                time_in:
                    status === "Present" || status === "Late"
                        ? currentTime
                        : null,
                remarks: "",
            };
        });
        setAttendanceRecords(updatedRecords);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedSchedule) {
            setError("Please select a class schedule");
            return;
        }

        try {
            setLoading(true);
            setError(null);
            setSuccess(null);

            const records = students.map((student) => {
                const timeIn = attendanceRecords[student.student_id]?.time_in;
                return {
                    student_id: student.student_id,
                    schedule_id: selectedSchedule.schedule_id,
                    attendance_date: attendanceDate,
                    status:
                        attendanceRecords[student.student_id]?.status ||
                        "Present",
                    time_in: timeIn ? `${timeIn}:00` : null, // Convert HH:MM to HH:MM:SS
                    remarks:
                        attendanceRecords[student.student_id]?.remarks || null,
                    marked_by: teacherId,
                };
            });

            await window.getCsrfCookie();
            await window.axios.post("/api/admin/attendance/bulk", {
                attendance_records: records,
            });
            setSuccess(
                `Attendance marked successfully for ${records.length} students`
            );

            // Reset form after 2 seconds
            setTimeout(() => {
                setSelectedSchedule(null);
                setStudents([]);
                setAttendanceRecords({});
                setSuccess(null);
            }, 2000);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to mark attendance"
            );
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="attendance-marking-container">
            <div className="attendance-header">
                <div className="header-content">
                    <h1>
                        <FaClipboardCheck />
                        Mark Attendance
                    </h1>
                    <p>Track student attendance for each class session</p>
                </div>
            </div>

            {error && (
                <div className="alert alert-error">
                    <FaTimesCircle />
                    {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success">
                    <FaCheckCircle />
                    {success}
                </div>
            )}

            <div className="controls-card">
                <div className="controls-grid">
                    <div className="form-group">
                        <label>Select Section *</label>
                        <select
                            onChange={(e) => setSelectedSection(e.target.value)}
                            value={selectedSection}
                        >
                            <option value=""> Select Section </option>
                            {sections.map((section) => (
                                <option
                                    key={section.section_id}
                                    value={section.section_id}
                                >
                                    {section.section_name} (
                                    {section.grade_level === 1
                                        ? "1st"
                                        : section.grade_level === 2
                                        ? "2nd"
                                        : section.grade_level === 3
                                        ? "3rd"
                                        : `${section.grade_level}th`}{" "}
                                    Year)
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Select Subject/Schedule *</label>
                        <select
                            onChange={(e) =>
                                handleScheduleChange(e.target.value)
                            }
                            value={selectedSchedule?.schedule_id || ""}
                            disabled={!selectedSection}
                        >
                            <option value="">
                                {selectedSection
                                    ? " Select Subject/Schedule "
                                    : " Select Section First "}
                            </option>
                            {filteredSchedules.map((schedule) => (
                                <option
                                    key={schedule.schedule_id}
                                    value={schedule.schedule_id}
                                >
                                    {schedule.subject?.subject_name} (
                                    {schedule.day_of_week} {schedule.start_time}
                                    )
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Date *</label>
                        <input
                            type="date"
                            value={attendanceDate}
                            onChange={(e) => setAttendanceDate(e.target.value)}
                        />
                    </div>
                </div>

                {selectedSchedule && (
                    <div className="bulk-actions">
                        <button
                            type="button"
                            onClick={() => handleMarkAll("Present")}
                            className="btn-bulk btn-present"
                        >
                            <FaUserCheck />
                            Mark All Present
                        </button>
                        <button
                            type="button"
                            onClick={() => handleMarkAll("Absent")}
                            className="btn-bulk btn-absent"
                        >
                            <FaUserTimes />
                            Mark All Absent
                        </button>
                        <button
                            type="button"
                            onClick={() => handleMarkAll("Late")}
                            className="btn-bulk btn-late"
                        >
                            <FaUserClock />
                            Mark All Late
                        </button>
                    </div>
                )}
            </div>

            {students.length > 0 && (
                <form onSubmit={handleSubmit}>
                    <div className="students-grid">
                        {students.map((student) => {
                            const record = attendanceRecords[
                                student.student_id
                            ] || {
                                status: "Present",
                                time_in: "",
                                remarks: "",
                            };

                            return (
                                <div
                                    key={student.student_id}
                                    className="student-card"
                                >
                                    <div className="student-info">
                                        <div className="student-avatar">
                                            {student.first_name[0]}
                                            {student.last_name[0]}
                                        </div>
                                        <div className="student-details">
                                            <h3>
                                                {student.first_name}{" "}
                                                {student.last_name}
                                            </h3>
                                            <p>ID: {student.student_id}</p>
                                        </div>
                                    </div>

                                    <div className="status-buttons">
                                        <button
                                            type="button"
                                            className={`status-btn status-present ${
                                                record.status === "Present"
                                                    ? "active"
                                                    : ""
                                            }`}
                                            onClick={() =>
                                                handleStatusChange(
                                                    student.student_id,
                                                    "status",
                                                    "Present"
                                                )
                                            }
                                        >
                                            <FaUserCheck />
                                            Present
                                        </button>
                                        <button
                                            type="button"
                                            className={`status-btn status-late ${
                                                record.status === "Late"
                                                    ? "active"
                                                    : ""
                                            }`}
                                            onClick={() =>
                                                handleStatusChange(
                                                    student.student_id,
                                                    "status",
                                                    "Late"
                                                )
                                            }
                                        >
                                            <FaUserClock />
                                            Late
                                        </button>
                                        <button
                                            type="button"
                                            className={`status-btn status-absent ${
                                                record.status === "Absent"
                                                    ? "active"
                                                    : ""
                                            }`}
                                            onClick={() =>
                                                handleStatusChange(
                                                    student.student_id,
                                                    "status",
                                                    "Absent"
                                                )
                                            }
                                        >
                                            <FaUserTimes />
                                            Absent
                                        </button>
                                        <button
                                            type="button"
                                            className={`status-btn status-excused ${
                                                record.status === "Excused"
                                                    ? "active"
                                                    : ""
                                            }`}
                                            onClick={() =>
                                                handleStatusChange(
                                                    student.student_id,
                                                    "status",
                                                    "Excused"
                                                )
                                            }
                                        >
                                            <FaCheckCircle />
                                            Excused
                                        </button>
                                    </div>

                                    {!["Absent", "Excused"].includes(
                                        record.status
                                    ) && (
                                        <div className="time-input-group">
                                            <label>Time In</label>
                                            {editingTimeFor ===
                                            student.student_id ? (
                                                <div className="time-edit-container">
                                                    <input
                                                        type="time"
                                                        value={tempTimeValue}
                                                        onChange={(e) =>
                                                            setTempTimeValue(
                                                                e.target.value
                                                            )
                                                        }
                                                        step="60"
                                                        className="time-input-editing"
                                                        autoFocus
                                                    />
                                                    <div className="time-action-buttons">
                                                        <button
                                                            type="button"
                                                            className="btn-time-ok"
                                                            onClick={() =>
                                                                handleTimeConfirm(
                                                                    student.student_id
                                                                )
                                                            }
                                                            title="Confirm"
                                                        >
                                                            <FaCheck />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn-time-cancel"
                                                            onClick={
                                                                handleTimeCancel
                                                            }
                                                            title="Cancel"
                                                        >
                                                            <FaTimes />
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="time-display-container">
                                                    <div className="time-display">
                                                        {record.time_in || ":"}
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className="btn-edit-time"
                                                        onClick={() =>
                                                            handleEditTime(
                                                                student.student_id
                                                            )
                                                        }
                                                        title="Edit Time"
                                                    >
                                                        <FaEdit />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div className="remarks-input-group">
                                        <label>Remarks (Optional)</label>
                                        <input
                                            type="text"
                                            value={record.remarks || ""}
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    student.student_id,
                                                    "remarks",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Add a note..."
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="submit-container">
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-submit-attendance"
                        >
                            {loading ? "Submitting..." : "Submit Attendance"}
                        </button>
                    </div>
                </form>
            )}

            {selectedSchedule && students.length === 0 && !loading && (
                <div className="empty-state">
                    <FaUserCheck />
                    <p>No students enrolled in this section</p>
                </div>
            )}
        </div>
    );
};

export default AttendanceMarking;
