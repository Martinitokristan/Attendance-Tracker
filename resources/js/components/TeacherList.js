import React, { useState, useEffect } from "react";
import {
    FaChalkboardTeacher,
    FaPlus,
    FaEdit,
    FaArchive,
    FaSearch,
} from "react-icons/fa";
import "../../sass/components/teacherlist.scss";

const TeacherList = () => {
    const [teachers, setTeachers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingTeacher, setEditingTeacher] = useState(null);
    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        date_of_birth: "",
        gender: "Male",
        address: "",
        hire_date: "",
        department_id: "",
        status: "active",
    });

    useEffect(() => {
        fetchTeachers();
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            const response = await window.axios.get("/api/admin/departments");
            setDepartments(response.data.data);
        } catch (error) {
            console.error("Failed to fetch departments", error);
        }
    };

    const fetchTeachers = async () => {
        try {
            setLoading(true);
            const response = await window.axios.get("/api/admin/teachers");
            setTeachers(response.data.data);
        } catch (error) {
            console.error("Failed to fetch teachers", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingTeacher) {
                await window.axios.put(
                    `/api/admin/teachers/${editingTeacher.teacher_id}`,
                    formData
                );
            } else {
                await window.axios.post("/api/admin/teachers", formData);
            }
            setShowForm(false);
            resetForm();
            fetchTeachers();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save teacher");
        }
    };

    const handleEdit = (teacher) => {
        setEditingTeacher(teacher);

        // Format dates to YYYY-MM-DD for date inputs
        let formattedDOB = "";
        if (teacher.date_of_birth) {
            const date = new Date(teacher.date_of_birth);
            if (!isNaN(date.getTime())) {
                formattedDOB = date.toISOString().split("T")[0];
            }
        }

        let formattedHireDate = "";
        if (teacher.hire_date) {
            const date = new Date(teacher.hire_date);
            if (!isNaN(date.getTime())) {
                formattedHireDate = date.toISOString().split("T")[0];
            }
        }

        setFormData({
            first_name: teacher.first_name,
            last_name: teacher.last_name,
            email: teacher.email,
            phone: teacher.phone || "",
            date_of_birth: formattedDOB,
            gender: teacher.gender || "Male",
            address: teacher.address || "",
            hire_date: formattedHireDate,
            department_id: teacher.department_id || "",
            status: teacher.status,
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to archive this teacher?")) return;
        try {
            await window.axios.delete(`/api/admin/teachers/${id}`);
            fetchTeachers();
        } catch (error) {
            alert("Failed to delete teacher");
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
            hire_date: "",
            department_id: "",
            status: "active",
        });
        setEditingTeacher(null);
    };

    return (
        <div className="teachers-container">
            <div className="teachers-header">
                <div className="header-content">
                    <h1>
                        <FaChalkboardTeacher />
                        Teachers Management
                    </h1>
                    <p>Manage teacher records and information</p>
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
                        Add Teacher
                    </button>
                </div>
            </div>

            <div className="teachers-table-container">
                <div className="table-wrapper">
                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner"></div>
                            <p>Loading teachers...</p>
                        </div>
                    ) : teachers.length === 0 ? (
                        <div className="empty-state">
                            <FaChalkboardTeacher />
                            <p>No teachers found. Add your first teacher!</p>
                        </div>
                    ) : (
                        <table className="teachers-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Department</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {teachers.map((teacher) => (
                                    <tr key={teacher.teacher_id}>
                                        <td>{teacher.teacher_id}</td>
                                        <td>{`${teacher.first_name} ${teacher.last_name}`}</td>
                                        <td>{teacher.email}</td>
                                        <td>{teacher.phone || "N/A"}</td>
                                        <td>
                                            {teacher.department
                                                ?.department_name || "N/A"}
                                        </td>
                                        <td>
                                            <span
                                                className={`status-badge ${teacher.status}`}
                                            >
                                                {teacher.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className="btn btn-edit"
                                                    onClick={() =>
                                                        handleEdit(teacher)
                                                    }
                                                >
                                                    <FaEdit />
                                                    Edit
                                                </button>
                                                <button
                                                    className="btn btn-archive"
                                                    onClick={() =>
                                                        handleDelete(
                                                            teacher.teacher_id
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
                        className="teacher-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>
                                <FaChalkboardTeacher />
                                {editingTeacher
                                    ? "Edit Teacher"
                                    : "Add New Teacher"}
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
                                        <label>First Name *</label>
                                        <input
                                            type="text"
                                            value={formData.first_name}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    first_name: e.target.value,
                                                })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Last Name *</label>
                                        <input
                                            type="text"
                                            value={formData.last_name}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    last_name: e.target.value,
                                                })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Email *</label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    email: e.target.value,
                                                })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Phone</label>
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onInput={(e) => {
                                                e.target.value = e.target.value
                                                    .replace(/[^0-9]/g, "")
                                                    .slice(0, 11);
                                            }}
                                            onChange={(e) => {
                                                setFormData({
                                                    ...formData,
                                                    phone: e.target.value,
                                                });
                                            }}
                                            placeholder="09XXXXXXXXX"
                                            maxLength="11"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Date of Birth</label>
                                        <input
                                            type="date"
                                            value={formData.date_of_birth}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    date_of_birth:
                                                        e.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Gender</label>
                                        <select
                                            value={formData.gender}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    gender: e.target.value,
                                                })
                                            }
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
                                            value={formData.address}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    address: e.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Department</label>
                                        <select
                                            value={formData.department_id}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    department_id:
                                                        e.target.value,
                                                })
                                            }
                                        >
                                            <option value="">
                                                Select Department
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
                                        <label>Hire Date *</label>
                                        <input
                                            type="date"
                                            value={formData.hire_date}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    hire_date: e.target.value,
                                                })
                                            }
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
                                        </select>
                                    </div>
                                </div>
                                <div className="button-group">
                                    <button
                                        type="submit"
                                        className="btn-submit"
                                    >
                                        Save Teacher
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

export default TeacherList;
