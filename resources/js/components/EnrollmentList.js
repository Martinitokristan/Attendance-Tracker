import React, { useState, useEffect } from "react";
import {
    FaCalendarAlt,
    FaPlus,
    FaEdit,
    FaArchive,
    FaUserGraduate,
    FaDoorOpen,
    FaEye,
    FaCheck,
    FaTimes,
    FaStickyNote,
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
} from "react-icons/fa";
import "../../sass/components/enrollmentlist.scss";

const EnrollmentList = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [students, setStudents] = useState([]);
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingEnrollment, setEditingEnrollment] = useState(null);
    const [viewingEnrollment, setViewingEnrollment] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [enrollmentNote, setEnrollmentNote] = useState("");
    const [formData, setFormData] = useState({
        student_id: "",
        section_id: "",
        academic_year: "2024-2025",
        semester: "First",
        enrollment_date: new Date().toISOString().split("T")[0],
        status: "active",
    });

    useEffect(() => {
        fetchEnrollments();
        fetchStudents();
        fetchSections();
    }, []);

    const fetchEnrollments = async () => {
        try {
            setLoading(true);
            const response = await window.axios.get("/api/admin/enrollments");
            setEnrollments(response.data.data);
        } catch (error) {
            console.error("Failed to fetch enrollments", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async () => {
        try {
            const response = await window.axios.get("/api/admin/students");
            setStudents(response.data.data);
        } catch (error) {
            console.error("Failed to fetch students", error);
        }
    };

    const fetchSections = async () => {
        try {
            const response = await window.axios.get("/api/admin/sections");
            console.log("Sections loaded:", response.data.data);
            setSections(response.data.data);
        } catch (error) {
            console.error("Failed to fetch sections", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await window.getCsrfCookie();
            if (editingEnrollment) {
                await window.axios.put(
                    `/api/admin/enrollments/${editingEnrollment.enrollment_id}`,
                    formData
                );
            } else {
                await window.axios.post("/api/admin/enrollments", formData);
            }
            setShowForm(false);
            resetForm();
            fetchEnrollments();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save enrollment");
        }
    };

    const handleEdit = (enrollment) => {
        setEditingEnrollment(enrollment);
        setFormData({
            student_id: enrollment.student_id,
            section_id: enrollment.section_id,
            academic_year: enrollment.academic_year,
            semester: enrollment.semester,
            enrollment_date: enrollment.enrollment_date,
            status: enrollment.status,
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to archive this enrollment?"))
            return;
        try {
            await window.getCsrfCookie();
            await window.axios.delete(`/api/admin/enrollments/${id}`);
            fetchEnrollments();
        } catch (error) {
            alert("Failed to delete enrollment");
        }
    };

    const resetForm = () => {
        setFormData({
            student_id: "",
            section_id: "",
            academic_year: "2024-2025",
            semester: "First",
            enrollment_date: new Date().toISOString().split("T")[0],
            status: "active",
        });
        setEditingEnrollment(null);
    };

    const handleViewDetails = (enrollment) => {
        console.log("Opening modal for student:", enrollment);
        console.log("Available sections:", sections);
        console.log("Student grade level:", enrollment.grade_level);
        setViewingEnrollment(enrollment);
        setEnrollmentNote(enrollment.current_enrollment?.notes || "");
        setShowDetailsModal(true);
    };

    const handleApproveEnrollment = async () => {
        if (!viewingEnrollment) return;

        const sectionId = viewingEnrollment.current_enrollment?.section_id;
        const enrollmentDate =
            viewingEnrollment.current_enrollment?.enrollment_date ||
            new Date().toISOString().split("T")[0];

        if (!sectionId) {
            alert("Please select a section before approving enrollment.");
            return;
        }

        try {
            await window.getCsrfCookie();

            if (viewingEnrollment.current_enrollment?.enrollment_id) {
                // Update existing enrollment
                await window.axios.put(
                    `/api/admin/enrollments/${viewingEnrollment.current_enrollment.enrollment_id}`,
                    {
                        student_id: viewingEnrollment.student_id,
                        section_id: sectionId,
                        enrollment_date: enrollmentDate,
                        academic_year: "2024-2025",
                        semester: "First",
                        status: "approved",
                        notes: enrollmentNote,
                    }
                );
            } else {
                // Create new enrollment
                await window.axios.post("/api/admin/enrollments", {
                    student_id: viewingEnrollment.student_id,
                    section_id: sectionId,
                    enrollment_date: enrollmentDate,
                    academic_year: "2024-2025",
                    semester: "First",
                    status: "approved",
                    notes: enrollmentNote,
                });
            }

            setShowDetailsModal(false);
            fetchStudents();
            alert("Enrollment approved successfully!");
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message || "Failed to approve enrollment"
            );
        }
    };

    const handleRejectEnrollment = async () => {
        if (!viewingEnrollment) return;
        if (!enrollmentNote.trim()) {
            alert(
                "Please provide a note explaining what requirements are needed."
            );
            return;
        }

        try {
            await window.getCsrfCookie();

            if (viewingEnrollment.current_enrollment?.enrollment_id) {
                // Update existing enrollment to pending
                await window.axios.put(
                    `/api/admin/enrollments/${viewingEnrollment.current_enrollment.enrollment_id}`,
                    {
                        student_id: viewingEnrollment.student_id,
                        section_id:
                            viewingEnrollment.current_enrollment.section_id,
                        enrollment_date:
                            viewingEnrollment.current_enrollment
                                .enrollment_date,
                        academic_year: "2024-2025",
                        semester: "First",
                        status: "pending",
                        notes: enrollmentNote,
                    }
                );
            } else {
                // Create new enrollment as pending
                await window.axios.post("/api/admin/enrollments", {
                    student_id: viewingEnrollment.student_id,
                    section_id:
                        viewingEnrollment.current_enrollment?.section_id ||
                        null,
                    enrollment_date: new Date().toISOString().split("T")[0],
                    academic_year: "2024-2025",
                    semester: "First",
                    status: "pending",
                    notes: enrollmentNote,
                });
            }

            setShowDetailsModal(false);
            fetchStudents();
            alert("Enrollment marked as pending with requirements note.");
        } catch (error) {
            console.error(error);
            alert("Failed to update enrollment");
        }
    };

    const handleSaveNote = async () => {
        if (!viewingEnrollment) return;

        if (!viewingEnrollment.current_enrollment?.enrollment_id) {
            alert(
                "No enrollment record exists yet. Please approve or mark as pending first."
            );
            return;
        }

        try {
            await window.getCsrfCookie();
            await window.axios.put(
                `/api/admin/enrollments/${viewingEnrollment.current_enrollment.enrollment_id}`,
                {
                    student_id: viewingEnrollment.student_id,
                    section_id: viewingEnrollment.current_enrollment.section_id,
                    enrollment_date:
                        viewingEnrollment.current_enrollment.enrollment_date,
                    academic_year:
                        viewingEnrollment.current_enrollment.academic_year,
                    semester: viewingEnrollment.current_enrollment.semester,
                    status: viewingEnrollment.current_enrollment.status,
                    notes: enrollmentNote,
                }
            );
            alert("Note saved successfully!");
            fetchStudents();
        } catch (error) {
            console.error(error);
            alert("Failed to save note");
        }
    };

    return (
        <div className="enrollments-container">
            <div className="enrollments-header">
                <div className="header-content">
                    <h1>
                        <FaCalendarAlt />
                        Student Enrollments
                    </h1>
                    <p>View student details and manage enrollments</p>
                </div>
            </div>

            <div className="enrollments-table-container">
                {loading ? (
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading...</p>
                    </div>
                ) : students.length === 0 ? (
                    <div className="empty-state">
                        <FaUserGraduate />
                        <p>No students found</p>
                    </div>
                ) : (
                    <table className="enrollments-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Student Name</th>
                                <th>Email</th>
                                <th>Year Level</th>
                                <th>Current Section</th>
                                <th>Enrollment Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((student) => (
                                <tr key={student.student_id}>
                                    <td>{student.student_id}</td>
                                    <td>
                                        <div className="student-info">
                                            <FaUserGraduate />
                                            {`${student.first_name} ${student.last_name}`}
                                        </div>
                                    </td>
                                    <td>{student.email}</td>
                                    <td>
                                        {student.grade_level}
                                        {student.grade_level === 1
                                            ? "st"
                                            : student.grade_level === 2
                                            ? "nd"
                                            : student.grade_level === 3
                                            ? "rd"
                                            : "th"}{" "}
                                        Year
                                    </td>
                                    <td>
                                        {student.current_enrollment?.section
                                            ?.section_name || (
                                            <span className="text-muted">
                                                Not Enrolled
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        <span
                                            className={`status-badge ${
                                                student.current_enrollment
                                                    ?.status || "pending"
                                            }`}
                                        >
                                            {student.current_enrollment
                                                ?.status || "pending"}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn btn-view"
                                                onClick={() => {
                                                    setViewingEnrollment(
                                                        student
                                                    );
                                                    setEnrollmentNote(
                                                        student
                                                            .current_enrollment
                                                            ?.notes || ""
                                                    );
                                                    setShowDetailsModal(true);
                                                }}
                                            >
                                                <FaEye />
                                                View Details
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {showForm && (
                <div
                    className="modal-overlay"
                    onClick={() => setShowForm(false)}
                >
                    <div
                        className="enrollment-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>
                                <FaCalendarAlt />
                                {editingEnrollment
                                    ? "Edit Enrollment"
                                    : "New Enrollment"}
                            </h2>
                            <button
                                className="close-button"
                                onClick={() => setShowForm(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="modal-body">
                            <form onSubmit={handleSubmit}>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>Student *</label>
                                        <select
                                            value={formData.student_id}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    student_id: e.target.value,
                                                })
                                            }
                                            required
                                        >
                                            <option value="">
                                                Select Student
                                            </option>
                                            {students.map((student) => (
                                                <option
                                                    key={student.student_id}
                                                    value={student.student_id}
                                                >
                                                    {student.first_name}{" "}
                                                    {student.last_name} - Grade{" "}
                                                    {student.grade_level}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Section *</label>
                                        <select
                                            value={formData.section_id}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    section_id: e.target.value,
                                                })
                                            }
                                            required
                                        >
                                            <option value="">
                                                Select Section
                                            </option>
                                            {sections.map((section) => (
                                                <option
                                                    key={section.section_id}
                                                    value={section.section_id}
                                                >
                                                    {section.section_name} -
                                                    Grade {section.grade_level}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Enrollment Date *</label>
                                        <input
                                            type="date"
                                            value={formData.enrollment_date}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    enrollment_date:
                                                        e.target.value,
                                                })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Status</label>
                                        <select
                                            value={formData.status}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    status: e.target.value,
                                                })
                                            }
                                        >
                                            <option value="active">
                                                Active
                                            </option>
                                            <option value="inactive">
                                                Inactive
                                            </option>
                                            <option value="completed">
                                                Completed
                                            </option>
                                        </select>
                                    </div>
                                </div>
                                <div className="button-group">
                                    <button
                                        type="submit"
                                        className="btn-submit"
                                    >
                                        Save Enrollment
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-cancel"
                                        onClick={() => setShowForm(false)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Student Details Modal with Enrollment */}
            {showDetailsModal && viewingEnrollment && (
                <div
                    className="modal-overlay"
                    onClick={() => setShowDetailsModal(false)}
                >
                    <div
                        className="details-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>
                                <FaUserGraduate />
                                Student Details & Enrollment
                            </h2>
                            <button
                                className="close-button"
                                onClick={() => setShowDetailsModal(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="modal-body">
                            {/* Student Information */}
                            <div className="student-details-section">
                                <h3>Personal Information</h3>
                                <div className="details-grid">
                                    <div className="detail-item">
                                        <label>Full Name:</label>
                                        <p>{`${viewingEnrollment.first_name} ${viewingEnrollment.last_name}`}</p>
                                    </div>
                                    <div className="detail-item">
                                        <label>
                                            <FaEnvelope /> Email:
                                        </label>
                                        <p>{viewingEnrollment.email}</p>
                                    </div>
                                    <div className="detail-item">
                                        <label>
                                            <FaPhone /> Phone:
                                        </label>
                                        <p>
                                            {viewingEnrollment.phone || "N/A"}
                                        </p>
                                    </div>
                                    <div className="detail-item">
                                        <label>Date of Birth:</label>
                                        <p>
                                            {viewingEnrollment.date_of_birth ||
                                                "N/A"}
                                        </p>
                                    </div>
                                    <div className="detail-item">
                                        <label>Gender:</label>
                                        <p>{viewingEnrollment.gender}</p>
                                    </div>
                                    <div className="detail-item">
                                        <label>
                                            <FaMapMarkerAlt /> Address:
                                        </label>
                                        <p>
                                            {viewingEnrollment.address || "N/A"}
                                        </p>
                                    </div>
                                    <div className="detail-item">
                                        <label>Parent/Guardian:</label>
                                        <p>{viewingEnrollment.guardian_name}</p>
                                    </div>
                                    <div className="detail-item">
                                        <label>Guardian Phone:</label>
                                        <p>
                                            {viewingEnrollment.guardian_phone}
                                        </p>
                                    </div>
                                    <div className="detail-item">
                                        <label>Guardian Email:</label>
                                        <p>
                                            {viewingEnrollment.guardian_email ||
                                                "N/A"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="divider"></div>

                            {/* Enrollment Section */}
                            <div className="enrollment-section">
                                <h3>Enrollment Information</h3>
                                <div className="enrollment-form">
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Section *</label>
                                            <select
                                                value={
                                                    viewingEnrollment
                                                        .current_enrollment
                                                        ?.section_id || ""
                                                }
                                                onChange={(e) => {
                                                    setViewingEnrollment({
                                                        ...viewingEnrollment,
                                                        current_enrollment: {
                                                            ...viewingEnrollment.current_enrollment,
                                                            section_id:
                                                                e.target.value,
                                                        },
                                                    });
                                                }}
                                            >
                                                <option value="">
                                                    Select Section
                                                </option>
                                                {(() => {
                                                    console.log(
                                                        "=== SECTION FILTERING DEBUG ==="
                                                    );
                                                    console.log(
                                                        "Student grade_level:",
                                                        viewingEnrollment.grade_level,
                                                        "Type:",
                                                        typeof viewingEnrollment.grade_level
                                                    );
                                                    console.log(
                                                        "Available sections:",
                                                        sections
                                                    );
                                                    sections.forEach((s) => {
                                                        console.log(
                                                            `Section ${
                                                                s.section_name
                                                            }: grade_level=${
                                                                s.grade_level
                                                            } (type: ${typeof s.grade_level}), matches=${
                                                                parseInt(
                                                                    s.grade_level
                                                                ) ===
                                                                parseInt(
                                                                    viewingEnrollment.grade_level
                                                                )
                                                            }`
                                                        );
                                                    });
                                                    const filtered =
                                                        sections.filter(
                                                            (s) =>
                                                                parseInt(
                                                                    s.grade_level
                                                                ) ===
                                                                parseInt(
                                                                    viewingEnrollment.grade_level
                                                                )
                                                        );
                                                    console.log(
                                                        "Filtered sections:",
                                                        filtered
                                                    );
                                                    console.log(
                                                        "=== END DEBUG ==="
                                                    );
                                                    return filtered.map(
                                                        (section) => {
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
                                                                    (Room:{" "}
                                                                    {
                                                                        section.room_number
                                                                    }
                                                                    ) -{" "}
                                                                    {
                                                                        section.grade_level
                                                                    }
                                                                    {yearSuffix}{" "}
                                                                    Year
                                                                </option>
                                                            );
                                                        }
                                                    );
                                                })()}
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>Enrollment Date *</label>
                                            <input
                                                type="date"
                                                value={
                                                    viewingEnrollment
                                                        .current_enrollment
                                                        ?.enrollment_date ||
                                                    new Date()
                                                        .toISOString()
                                                        .split("T")[0]
                                                }
                                                onChange={(e) => {
                                                    setViewingEnrollment({
                                                        ...viewingEnrollment,
                                                        current_enrollment: {
                                                            ...viewingEnrollment.current_enrollment,
                                                            enrollment_date:
                                                                e.target.value,
                                                        },
                                                    });
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>
                                            <FaStickyNote /> Notes /
                                            Requirements
                                        </label>
                                        <textarea
                                            value={enrollmentNote}
                                            onChange={(e) =>
                                                setEnrollmentNote(
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Add notes about missing requirements, documents needed, or approval status..."
                                            rows="4"
                                        ></textarea>
                                    </div>

                                    <div className="enrollment-actions">
                                        <button
                                            className="btn btn-approve"
                                            onClick={handleApproveEnrollment}
                                            disabled={
                                                !viewingEnrollment
                                                    .current_enrollment
                                                    ?.section_id
                                            }
                                        >
                                            <FaCheck />
                                            Approve Enrollment
                                        </button>
                                        <button
                                            className="btn btn-pending"
                                            onClick={handleRejectEnrollment}
                                        >
                                            <FaTimes />
                                            Mark as Pending (Add Requirements)
                                        </button>
                                        <button
                                            className="btn btn-save-note"
                                            onClick={handleSaveNote}
                                        >
                                            <FaStickyNote />
                                            Save Note Only
                                        </button>
                                    </div>

                                    {viewingEnrollment.current_enrollment
                                        ?.notes && (
                                        <div className="existing-notes">
                                            <strong>Previous Notes:</strong>
                                            <p>
                                                {
                                                    viewingEnrollment
                                                        .current_enrollment
                                                        .notes
                                                }
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EnrollmentList;
