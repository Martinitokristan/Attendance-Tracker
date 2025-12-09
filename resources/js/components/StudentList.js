import React, { useState, useEffect } from "react";
import {
    FaUserGraduate,
    FaPlus,
    FaEdit,
    FaArchive,
    FaSearch,
} from "react-icons/fa";
import "../../sass/components/studentlist.scss";

const StudentList = () => {
    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterYearLevel, setFilterYearLevel] = useState("all");
    const [filterSection, setFilterSection] = useState("all");
    const [filterSubject, setFilterSubject] = useState("all");
    const [sections, setSections] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        date_of_birth: "",
        gender: "Male",
        address: "",
        guardian_name: "",
        guardian_phone: "",
        guardian_email: "",
        grade_level: 1,
    });

    useEffect(() => {
        fetchStudents();
        fetchSections();
        fetchSubjects();
    }, []);

    useEffect(() => {
        filterStudents();
    }, [students, searchTerm, filterYearLevel, filterSection, filterSubject]);

    const filterStudents = () => {
        let filtered = [...students];

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter((student) => {
                const fullName =
                    `${student.first_name} ${student.last_name}`.toLowerCase();
                const email = student.email.toLowerCase();
                const search = searchTerm.toLowerCase();
                return fullName.includes(search) || email.includes(search);
            });
        }

        // Section filter
        if (filterSection !== "all") {
            filtered = filtered.filter((student) => {
                const enrollment =
                    student.current_enrollment || student.enrollments?.[0];
                return enrollment?.section_id === parseInt(filterSection);
            });
        }

        // Subject filter
        if (filterSubject !== "all") {
            filtered = filtered.filter((student) => {
                const enrollment =
                    student.current_enrollment || student.enrollments?.[0];
                if (!enrollment?.section_id) return false;

                // Check if student's section has this subject in schedules
                return student.subjects?.some(
                    (subject) => subject.subject_id === parseInt(filterSubject)
                );
            });
        }

        // Year level filter
        if (filterYearLevel !== "all") {
            filtered = filtered.filter(
                (student) => student.grade_level === parseInt(filterYearLevel)
            );
        }

        setFilteredStudents(filtered);
    };

    const fetchStudents = async () => {
        try {
            setLoading(true);
            const response = await window.axios.get("/api/admin/students");
            setStudents(response.data.data);
            setError(null);
        } catch (err) {
            setError("Failed to fetch students");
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
            console.error("Failed to fetch sections", err);
        }
    };

    const fetchSubjects = async () => {
        try {
            const response = await window.axios.get("/api/admin/subjects");
            setSubjects(response.data.data);
        } catch (err) {
            console.error("Failed to fetch subjects", err);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await window.getCsrfCookie();
            if (editingStudent) {
                await window.axios.put(
                    `/api/admin/students/${editingStudent.student_id}`,
                    formData
                );
            } else {
                await window.axios.post("/api/admin/students", formData);
            }
            fetchStudents();
            resetForm();
        } catch (err) {
            setError("Failed to save student");
            console.error(err);
        }
    };

    const handleEdit = (student) => {
        setEditingStudent(student);

        // Format date_of_birth to YYYY-MM-DD for date input
        let formattedDOB = "";
        if (student.date_of_birth) {
            const date = new Date(student.date_of_birth);
            if (!isNaN(date.getTime())) {
                formattedDOB = date.toISOString().split("T")[0];
            }
        }

        setFormData({
            first_name: student.first_name,
            last_name: student.last_name,
            email: student.email,
            phone: student.phone || "",
            date_of_birth: formattedDOB,
            gender: student.gender || "Male",
            address: student.address || "",
            guardian_name: student.guardian_name || "",
            guardian_phone: student.guardian_phone || "",
            guardian_email: student.guardian_email || "",
            grade_level: student.grade_level,
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to archive this student?")) {
            try {
                await window.getCsrfCookie();
                await window.axios.delete(`/api/admin/students/${id}`);
                fetchStudents();
            } catch (err) {
                setError("Failed to delete student");
                console.error(err);
            }
        }
    };

    const resetForm = () => {
        setFormData({
            first_name: "",
            last_name: "",
            email: "",
            phone: "",
            date_of_birth: "",
            gender: "Male",
            address: "",
            guardian_name: "",
            guardian_phone: "",
            guardian_email: "",
            grade_level: 1,
        });
        setEditingStudent(null);
        setShowForm(false);
    };

    return (
        <div className="students-container">
            <div className="students-header">
                <div className="header-content">
                    <h1>
                        <FaUserGraduate />
                        Students Management
                    </h1>
                    <p>Manage student records and information</p>
                </div>
                <div className="header-actions">
                    <button
                        className="btn-add"
                        onClick={() => {
                            resetForm();
                            setShowForm(true);
                        }}
                    >
                        <FaPlus />
                        Add Student
                    </button>
                </div>
            </div>

            {/* Search and Filter Section */}
            <div className="students-filters">
                <div className="search-box">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                <div className="filter-group">
                    <select
                        id="sectionFilter"
                        value={filterSection}
                        onChange={(e) => setFilterSection(e.target.value)}
                        className="filter-select"
                    >
                        <option value="all">All Sections</option>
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
                <div className="filter-group">
                    <select
                        id="subjectFilter"
                        value={filterSubject}
                        onChange={(e) => setFilterSubject(e.target.value)}
                        className="filter-select"
                    >
                        <option value="all">All Subjects</option>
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
                <div className="filter-group">
                    <select
                        id="yearLevelFilter"
                        value={filterYearLevel}
                        onChange={(e) => setFilterYearLevel(e.target.value)}
                        className="filter-select"
                    >
                        <option value="all">All Years</option>
                        <option value="1">1st Year</option>
                        <option value="2">2nd Year</option>
                        <option value="3">3rd Year</option>
                        <option value="4">4th Year</option>
                    </select>
                </div>
            </div>

            <div className="students-table-container">
                <div className="table-wrapper">
                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner"></div>
                            <p>Loading students...</p>
                        </div>
                    ) : filteredStudents.length === 0 ? (
                        <div className="empty-state">
                            <FaUserGraduate />
                            <p>
                                {searchTerm ||
                                filterYearLevel !== "all" ||
                                filterSection !== "all" ||
                                filterSubject !== "all"
                                    ? "No students found matching your filters."
                                    : "No students found. Add your first student!"}
                            </p>
                        </div>
                    ) : (
                        <table className="students-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Year Level</th>
                                    <th>Section</th>
                                    <th>Subjects</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.map((student) => (
                                    <tr key={student.student_id}>
                                        <td>{student.student_id}</td>
                                        <td>{`${student.first_name} ${student.last_name}`}</td>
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
                                                ?.section_name ||
                                                "Not Enrolled"}
                                        </td>
                                        <td>
                                            {student.current_enrollment?.section
                                                ?.schedules?.length > 0 ? (
                                                <div className="subjects-list">
                                                    {student.current_enrollment.section.schedules
                                                        .slice(0, 3)
                                                        .map(
                                                            (schedule, idx) => (
                                                                <span
                                                                    key={idx}
                                                                    className="subject-tag"
                                                                >
                                                                    {
                                                                        schedule
                                                                            .subject
                                                                            ?.subject_name
                                                                    }
                                                                </span>
                                                            )
                                                        )}
                                                    {student.current_enrollment
                                                        .section.schedules
                                                        .length > 3 && (
                                                        <span className="subject-tag more">
                                                            +
                                                            {student
                                                                .current_enrollment
                                                                .section
                                                                .schedules
                                                                .length - 3}
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-muted">
                                                    No subjects
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            {student.current_enrollment ? (
                                                <span
                                                    className={`status-badge ${student.current_enrollment.status}`}
                                                >
                                                    {
                                                        student
                                                            .current_enrollment
                                                            .status
                                                    }
                                                </span>
                                            ) : (
                                                <span className="status-badge pending">
                                                    Not Enrolled
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className="btn btn-edit"
                                                    onClick={() =>
                                                        handleEdit(student)
                                                    }
                                                >
                                                    <FaEdit />
                                                    Edit
                                                </button>
                                                <button
                                                    className="btn btn-archive"
                                                    onClick={() =>
                                                        handleDelete(
                                                            student.student_id
                                                        )
                                                    }
                                                >
                                                    <FaArchive />
                                                    Archive
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {showForm && (
                <div
                    className="modal-overlay"
                    onClick={() => setShowForm(false)}
                >
                    <div
                        className="student-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>
                                <FaUserGraduate />
                                {editingStudent
                                    ? "Edit Student"
                                    : "Add New Student"}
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
                                        <label>First Name </label>
                                        <input
                                            type="text"
                                            name="first_name"
                                            value={formData.first_name}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Last Name </label>
                                        <input
                                            type="text"
                                            name="last_name"
                                            value={formData.last_name}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Email </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Phone</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onInput={(e) => {
                                                e.target.value = e.target.value
                                                    .replace(/[^0-9]/g, "")
                                                    .slice(0, 11);
                                            }}
                                            onChange={handleInputChange}
                                            placeholder="09XXXXXXXXX"
                                            maxLength="11"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Date of Birth </label>
                                        <input
                                            type="date"
                                            name="date_of_birth"
                                            value={formData.date_of_birth}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Gender</label>
                                        <select
                                            name="gender"
                                            value={formData.gender}
                                            onChange={handleInputChange}
                                        >
                                            <option value="Male">Male</option>
                                            <option value="Female">
                                                Female
                                            </option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Address</label>
                                        <input
                                            type="text"
                                            name="address"
                                            value={formData.address}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Parent/Guardian Name</label>
                                        <input
                                            type="text"
                                            name="guardian_name"
                                            value={formData.guardian_name}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Parent/Guardian Phone</label>
                                        <input
                                            type="tel"
                                            name="guardian_phone"
                                            value={formData.guardian_phone}
                                            onInput={(e) => {
                                                e.target.value = e.target.value
                                                    .replace(/[^0-9]/g, "")
                                                    .slice(0, 11);
                                            }}
                                            onChange={handleInputChange}
                                            placeholder="09XXXXXXXXX"
                                            maxLength="11"
                                            pattern="09[0-9]{9}"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Parent/Guardian Email</label>
                                        <input
                                            type="email"
                                            name="guardian_email"
                                            value={formData.guardian_email}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Year Level </label>
                                        <select
                                            name="grade_level"
                                            value={formData.grade_level}
                                            onChange={handleInputChange}
                                        >
                                            <option value="1">
                                                1st Year College
                                            </option>
                                            <option value="2">
                                                2nd Year College
                                            </option>
                                            <option value="3">
                                                3rd Year College
                                            </option>
                                            <option value="4">
                                                4th Year College
                                            </option>
                                        </select>
                                    </div>
                                </div>
                                <div className="button-group">
                                    <button
                                        type="submit"
                                        className="btn-submit"
                                    >
                                        Save Student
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
        </div>
    );
};

export default StudentList;
