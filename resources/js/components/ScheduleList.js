import React, { useState, useEffect } from "react";
import {
    FaPlus,
    FaClock,
    FaCalendarAlt,
    FaChalkboardTeacher,
    FaEdit,
    FaArchive,
} from "react-icons/fa";
import "../../sass/components/schedulelist.scss";

const ScheduleList = () => {
    const [schedules, setSchedules] = useState([]);
    const [sections, setSections] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [selectedDepartment, setSelectedDepartment] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const [formData, setFormData] = useState({
        section_id: "",
        subject_id: "",
        teacher_id: "",
        day_of_week: "",
        start_time: "",
        end_time: "",
        room_number: "",
        academic_year: "",
        semester: "",
    });

    const daysOfWeek = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
    ];
    const semesters = ["First", "Second"];

    useEffect(() => {
        fetchSchedules();
        fetchSections();
        fetchSubjects();
        fetchTeachers();
        fetchDepartments();
    }, []);

    const fetchSchedules = async () => {
        try {
            setLoading(true);
            const response = await window.axios.get("/api/admin/schedules");
            setSchedules(response.data.data);
            setError(null);
        } catch (err) {
            setError("Failed to fetch schedules");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchSections = async () => {
        try {
            const response = await window.axios.get("/api/admin/sections");
            setSections(response.data.data);
        } catch (err) {
            console.error("Failed to fetch sections:", err);
        }
    };

    const fetchSubjects = async () => {
        try {
            const response = await window.axios.get("/api/admin/subjects");
            setSubjects(response.data.data);
        } catch (err) {
            console.error("Failed to fetch subjects:", err);
        }
    };

    const fetchTeachers = async () => {
        try {
            const response = await window.axios.get("/api/admin/teachers");
            setTeachers(response.data.data);
        } catch (err) {
            console.error("Failed to fetch teachers:", err);
        }
    };

    const fetchDepartments = async () => {
        try {
            const response = await window.axios.get("/api/admin/departments");
            setDepartments(response.data.data);
        } catch (err) {
            console.error("Failed to fetch departments:", err);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await window.getCsrfCookie();

            // Add seconds to time format if not present
            const scheduleData = {
                ...formData,
                start_time:
                    formData.start_time.length === 5
                        ? `${formData.start_time}:00`
                        : formData.start_time,
                end_time:
                    formData.end_time.length === 5
                        ? `${formData.end_time}:00`
                        : formData.end_time,
            };

            if (editingSchedule) {
                await window.axios.put(
                    `/api/admin/schedules/${editingSchedule.schedule_id}`,
                    scheduleData
                );
                setSuccess("Schedule updated successfully!");
            } else {
                await window.axios.post("/api/admin/schedules", scheduleData);
                setSuccess("Schedule created successfully!");
            }

            await fetchSchedules();
            handleCloseModal();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save schedule");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (schedule) => {
        setEditingSchedule(schedule);

        // Find the section to get its department_id
        const section = sections.find(
            (s) => s.section_id === schedule.section_id
        );
        if (section && section.department_id) {
            setSelectedDepartment(String(section.department_id));
        }

        setFormData({
            section_id: schedule.section_id,
            subject_id: schedule.subject_id,
            teacher_id: schedule.teacher_id,
            day_of_week: schedule.day_of_week,
            start_time: schedule.start_time,
            end_time: schedule.end_time,
            room_number: schedule.room_number || "",
            academic_year: schedule.academic_year,
            semester: schedule.semester,
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to archive this schedule?")) return;

        try {
            setLoading(true);
            await window.getCsrfCookie();
            await window.axios.delete(`/api/admin/schedules/${id}`);
            setSuccess("Schedule deleted successfully!");
            await fetchSchedules();
        } catch (err) {
            setError("Failed to delete schedule");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingSchedule(null);
        resetForm();
        setError(null);
    };

    const resetForm = () => {
        setFormData({
            section_id: "",
            subject_id: "",
            teacher_id: "",
            day_of_week: "",
            start_time: "",
            end_time: "",
            room_number: "",
            academic_year: "",
            semester: "",
        });
        setSelectedDepartment("");
    };

    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => setSuccess(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [success]);

    return (
        <div className="student-list-container">
            <div className="page-header">
                <div className="header-left">
                    <div className="icon-wrapper"></div>
                    <div className="header-text"></div>
                </div>
            </div>

            <div className="content-wrapper">
                {error && (
                    <div className="alert alert-error">
                        <span>{error}</span>
                        <button onClick={() => setError(null)}>&times;</button>
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        <span>{success}</span>
                        <button onClick={() => setSuccess(null)}>
                            &times;
                        </button>
                    </div>
                )}

                <div className="schedules-header-card">
                    <div className="schedules-header">
                        <div className="header-content">
                            <h1>
                                <FaClock />
                                Class Schedules
                            </h1>
                            <p>Manage class schedules and timetables</p>
                        </div>
                        <div className="header-actions">
                            <button
                                className="btn-add"
                                onClick={() => setShowModal(true)}
                            >
                                <FaPlus /> Add Schedule
                            </button>
                        </div>
                    </div>
                </div>

                {loading && !showModal ? (
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading schedules...</p>
                    </div>
                ) : schedules.length === 0 ? (
                    <div className="empty-state-card">
                        <FaCalendarAlt className="empty-icon" />
                        <h3>No Schedules Yet</h3>
                        <p>Start by creating your first class schedule</p>
                        <button
                            className="btn-add"
                            onClick={() => setShowModal(true)}
                        >
                            <FaPlus /> Create First Schedule
                        </button>
                    </div>
                ) : (
                    <div className="schedule-card">
                        <table className="schedule-table">
                            <thead>
                                <tr>
                                    <th>Section</th>
                                    <th>Subject</th>
                                    <th>Teacher</th>
                                    <th>Day</th>
                                    <th>Time</th>
                                    <th>Room</th>
                                    <th>Academic Year</th>
                                    <th>Semester</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {schedules.map((schedule) => (
                                    <tr key={schedule.schedule_id}>
                                        <td>
                                            <div className="schedule-info">
                                                <strong>
                                                    {
                                                        schedule.section
                                                            ?.section_name
                                                    }
                                                </strong>
                                                <small>
                                                    {(() => {
                                                        const level =
                                                            schedule.section
                                                                ?.grade_level;
                                                        const suffix =
                                                            level === 1
                                                                ? "st"
                                                                : level === 2
                                                                ? "nd"
                                                                : level === 3
                                                                ? "rd"
                                                                : "th";
                                                        return `${level}${suffix} Year`;
                                                    })()}
                                                </small>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="schedule-info">
                                                <strong>
                                                    {
                                                        schedule.subject
                                                            ?.subject_name
                                                    }
                                                </strong>
                                                <small>
                                                    {
                                                        schedule.subject
                                                            ?.subject_code
                                                    }
                                                </small>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="teacher-info">
                                                <FaChalkboardTeacher />
                                                <span>
                                                    {
                                                        schedule.teacher
                                                            ?.first_name
                                                    }{" "}
                                                    {
                                                        schedule.teacher
                                                            ?.last_name
                                                    }
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="status-badge status-active">
                                                {schedule.day_of_week}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="time-info">
                                                <FaClock />
                                                <span>
                                                    {schedule.start_time?.substring(
                                                        0,
                                                        5
                                                    )}{" "}
                                                    -{" "}
                                                    {schedule.end_time?.substring(
                                                        0,
                                                        5
                                                    )}
                                                </span>
                                            </div>
                                        </td>
                                        <td>{schedule.room_number || "N/A"}</td>
                                        <td>{schedule.academic_year}</td>
                                        <td>
                                            <span className="status-badge status-inactive">
                                                {schedule.semester}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className="btn-icon btn-edit"
                                                    onClick={() =>
                                                        handleEdit(schedule)
                                                    }
                                                    title="Edit"
                                                >
                                                    <FaEdit />
                                                </button>
                                                <button
                                                    className="btn-icon btn-archive"
                                                    onClick={() =>
                                                        handleDelete(
                                                            schedule.schedule_id
                                                        )
                                                    }
                                                    title="Archive"
                                                >
                                                    <FaArchive />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div
                        className="modal-content schedule-modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2 className="modal-title">
                                <FaClock style={{ marginRight: "0.5rem" }} />
                                {editingSchedule
                                    ? "Edit Schedule"
                                    : "Add New Schedule"}
                            </h2>
                            <button
                                className="btn-close"
                                onClick={handleCloseModal}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-divider" />
                        <form
                            onSubmit={handleSubmit}
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                flex: 1,
                                minHeight: 0,
                            }}
                        >
                            <div className="modal-body">
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>Department *</label>
                                        <select
                                            value={selectedDepartment}
                                            onChange={(e) => {
                                                setSelectedDepartment(
                                                    e.target.value
                                                );
                                                setFormData({
                                                    ...formData,
                                                    section_id: "",
                                                    subject_id: "",
                                                    teacher_id: "",
                                                });
                                            }}
                                            required
                                        >
                                            <option value="" disabled>
                                                Department
                                            </option>
                                            {departments.map((dept) => (
                                                <option
                                                    key={dept.department_id}
                                                    value={dept.department_id}
                                                >
                                                    {dept.department_name} (
                                                    {dept.department_code})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Section *</label>
                                        <select
                                            name="section_id"
                                            value={formData.section_id}
                                            onChange={handleInputChange}
                                            required
                                            disabled={!selectedDepartment}
                                        >
                                            <option value="" disabled>
                                                Section
                                            </option>
                                            {sections
                                                .filter(
                                                    (s) =>
                                                        !selectedDepartment ||
                                                        String(
                                                            s.department_id
                                                        ) ===
                                                            String(
                                                                selectedDepartment
                                                            )
                                                )
                                                .map((section) => {
                                                    const yearSuffix =
                                                        section.grade_level ===
                                                        1
                                                            ? "st"
                                                            : section.grade_level ===
                                                              2
                                                            ? "nd"
                                                            : section.grade_level ===
                                                              3
                                                            ? "rd"
                                                            : "th";
                                                    return (
                                                        <option
                                                            key={
                                                                section.section_id
                                                            }
                                                            value={
                                                                section.section_id
                                                            }
                                                        >
                                                            {
                                                                section.section_name
                                                            }{" "}
                                                            (
                                                            {
                                                                section.grade_level
                                                            }
                                                            {yearSuffix} Year)
                                                        </option>
                                                    );
                                                })}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Subject *</label>
                                        <select
                                            name="subject_id"
                                            value={formData.subject_id}
                                            onChange={handleInputChange}
                                            required
                                            disabled={!selectedDepartment}
                                        >
                                            <option value="" disabled>
                                                Subject
                                            </option>
                                            {subjects
                                                .filter(
                                                    (s) =>
                                                        !selectedDepartment ||
                                                        String(
                                                            s.department_id
                                                        ) ===
                                                            String(
                                                                selectedDepartment
                                                            )
                                                )
                                                .map((subject) => (
                                                    <option
                                                        key={subject.subject_id}
                                                        value={
                                                            subject.subject_id
                                                        }
                                                    >
                                                        {subject.subject_name} (
                                                        {subject.subject_code})
                                                    </option>
                                                ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Teacher *</label>
                                        <select
                                            name="teacher_id"
                                            value={formData.teacher_id}
                                            onChange={handleInputChange}
                                            required
                                            disabled={!selectedDepartment}
                                        >
                                            <option value="" disabled>
                                                Teacher
                                            </option>
                                            {teachers
                                                .filter(
                                                    (t) =>
                                                        !selectedDepartment ||
                                                        String(
                                                            t.department_id
                                                        ) ===
                                                            String(
                                                                selectedDepartment
                                                            )
                                                )
                                                .map((teacher) => (
                                                    <option
                                                        key={teacher.teacher_id}
                                                        value={
                                                            teacher.teacher_id
                                                        }
                                                    >
                                                        {teacher.first_name}{" "}
                                                        {teacher.last_name}
                                                    </option>
                                                ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Day of Week *</label>
                                        <select
                                            name="day_of_week"
                                            value={formData.day_of_week}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="" disabled>
                                                Day
                                            </option>
                                            {daysOfWeek.map((day) => (
                                                <option key={day} value={day}>
                                                    {day}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Start Time *</label>
                                        <input
                                            type="time"
                                            name="start_time"
                                            value={formData.start_time}
                                            onChange={handleInputChange}
                                            required
                                            placeholder="Start Time"
                                            style={{ fontSize: "0.85em" }}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>End Time *</label>
                                        <input
                                            type="time"
                                            name="end_time"
                                            value={formData.end_time}
                                            onChange={handleInputChange}
                                            required
                                            placeholder="End Time"
                                            style={{ fontSize: "0.85em" }}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Room Number</label>
                                        <input
                                            type="text"
                                            name="room_number"
                                            value={formData.room_number}
                                            onChange={handleInputChange}
                                            placeholder="101, Lab 1"
                                            style={{ fontSize: "0.85em" }}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Academic Year *</label>
                                        <input
                                            type="text"
                                            name="academic_year"
                                            value={formData.academic_year}
                                            onChange={handleInputChange}
                                            placeholder="2025-2026"
                                            required
                                            style={{ fontSize: "0.85em" }}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Semester *</label>
                                        <select
                                            name="semester"
                                            value={formData.semester}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="" disabled>
                                                Semester
                                            </option>
                                            {semesters.map((sem) => (
                                                <option key={sem} value={sem}>
                                                    {sem}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={handleCloseModal}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={loading}
                                >
                                    {loading
                                        ? "Saving..."
                                        : editingSchedule
                                        ? "Update Schedule"
                                        : "Create Schedule"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScheduleList;
