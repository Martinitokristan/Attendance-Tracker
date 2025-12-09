import React, { useState, useEffect } from "react";
import { FaBook, FaPlus, FaEdit, FaArchive } from "react-icons/fa";
import "../../sass/components/subjectlist.scss";

const SubjectList = () => {
    const [subjects, setSubjects] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingSubject, setEditingSubject] = useState(null);
    const [formData, setFormData] = useState({
        subject_name: "",
        subject_code: "",
        description: "",
        credits: 3,
        department_id: "",
    });

    useEffect(() => {
        fetchSubjects();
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

    const fetchSubjects = async () => {
        try {
            setLoading(true);
            const response = await window.axios.get("/api/admin/subjects");
            setSubjects(response.data.data);
        } catch (error) {
            console.error("Failed to fetch subjects", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingSubject) {
                await window.axios.put(
                    `/api/admin/subjects/${editingSubject.subject_id}`,
                    formData
                );
            } else {
                await window.axios.post("/api/admin/subjects", formData);
            }
            setShowForm(false);
            resetForm();
            fetchSubjects();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save subject");
        }
    };

    const handleEdit = (subject) => {
        setEditingSubject(subject);
        setFormData({
            subject_name: subject.subject_name,
            subject_code: subject.subject_code,
            description: subject.description || "",
            credits: subject.credits || 3,
            department_id: subject.department_id || "",
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to archive this subject?")) return;
        try {
            await window.axios.delete(`/api/admin/subjects/${id}`);
            fetchSubjects();
        } catch (error) {
            alert("Failed to delete subject");
        }
    };

    const resetForm = () => {
        setFormData({
            subject_name: "",
            subject_code: "",
            description: "",
            credits: 3,
            department_id: "",
        });
        setEditingSubject(null);
    };

    return (
        <div className="subjects-container">
            <div className="subjects-header">
                <div className="header-content">
                    <h1>
                        <FaBook />
                        Subjects Management
                    </h1>
                    <p>Manage academic subjects and courses</p>
                </div>
                <button
                    className="btn-add"
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                >
                    <FaPlus />
                    Add Subject
                </button>
            </div>

            <div className="subjects-table-container">
                {loading ? (
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading...</p>
                    </div>
                ) : subjects.length === 0 ? (
                    <div className="empty-state">
                        <FaBook />
                        <p>No subjects found</p>
                    </div>
                ) : (
                    <table className="subjects-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Subject Name</th>
                                <th>Code</th>
                                <th>Description</th>
                                <th>Credits</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {subjects.map((subject) => (
                                <tr key={subject.subject_id}>
                                    <td>{subject.subject_id}</td>
                                    <td>{subject.subject_name}</td>
                                    <td>
                                        <span className="code-badge">
                                            {subject.subject_code}
                                        </span>
                                    </td>
                                    <td>{subject.description || "N/A"}</td>
                                    <td>{subject.credits}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn btn-edit"
                                                onClick={() =>
                                                    handleEdit(subject)
                                                }
                                            >
                                                <FaEdit />
                                                Edit
                                            </button>
                                            <button
                                                className="btn btn-archive"
                                                onClick={() =>
                                                    handleDelete(
                                                        subject.subject_id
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

            {showForm && (
                <div
                    className="modal-overlay"
                    onClick={() => setShowForm(false)}
                >
                    <div
                        className="subject-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>
                                <FaBook />
                                {editingSubject
                                    ? "Edit Subject"
                                    : "Add New Subject"}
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
                                        <label>Subject Name *</label>
                                        <input
                                            type="text"
                                            value={formData.subject_name}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    subject_name:
                                                        e.target.value,
                                                })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Subject Code *</label>
                                        <input
                                            type="text"
                                            value={formData.subject_code}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    subject_code:
                                                        e.target.value,
                                                })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Credits</label>
                                        <input
                                            type="number"
                                            value={formData.credits}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    credits: e.target.value,
                                                })
                                            }
                                            min="1"
                                            max="10"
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
                                    <div className="form-group full-width">
                                        <label>Description</label>
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    description: e.target.value,
                                                })
                                            }
                                            rows="3"
                                        />
                                    </div>
                                </div>
                                <div className="button-group">
                                    <button
                                        type="submit"
                                        className="btn-submit"
                                    >
                                        Save Subject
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

export default SubjectList;
