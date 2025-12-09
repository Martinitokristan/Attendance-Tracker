import React, { useState, useEffect } from "react";
import { FaUsers, FaPlus, FaEdit, FaArchive, FaDoorOpen } from "react-icons/fa";
import "../../sass/components/sectionlist.scss";

const SectionList = () => {
    const [sections, setSections] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingSection, setEditingSection] = useState(null);
    const [formData, setFormData] = useState({
        section_name: "",
        grade_level: 1,
        room_number: "",
        capacity: 40,
        department_id: "",
        academic_year:
            new Date().getFullYear() + "-" + (new Date().getFullYear() + 1),
    });

    useEffect(() => {
        fetchSections();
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

    const fetchSections = async () => {
        try {
            setLoading(true);
            const response = await window.axios.get("/api/admin/sections");
            setSections(response.data.data);
        } catch (error) {
            console.error("Failed to fetch sections", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingSection) {
                await window.axios.put(
                    `/api/admin/sections/${editingSection.section_id}`,
                    formData
                );
            } else {
                await window.axios.post("/api/admin/sections", formData);
            }
            setShowForm(false);
            resetForm();
            fetchSections();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save section");
        }
    };

    const handleEdit = (section) => {
        setEditingSection(section);
        setFormData({
            section_name: section.section_name,
            grade_level: section.grade_level,
            room_number: section.room_number || "",
            capacity: section.capacity || 40,
            department_id: section.department_id || "",
            academic_year:
                section.academic_year ||
                new Date().getFullYear() + "-" + (new Date().getFullYear() + 1),
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to archive this section?")) return;
        try {
            await window.axios.delete(`/api/admin/sections/${id}`);
            fetchSections();
        } catch (error) {
            alert("Failed to delete section");
        }
    };

    const resetForm = () => {
        setFormData({
            section_name: "",
            grade_level: 1,
            room_number: "",
            capacity: 40,
            department_id: "",
            academic_year:
                new Date().getFullYear() + "-" + (new Date().getFullYear() + 1),
        });
        setEditingSection(null);
    };

    return (
        <div className="sections-container">
            <div className="sections-header">
                <div className="header-content">
                    <h1>
                        <FaDoorOpen />
                        Sections Management
                    </h1>
                    <p>Manage class sections and rooms</p>
                </div>
                <button
                    className="btn-add"
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                >
                    <FaPlus />
                    Add Section
                </button>
            </div>

            <div className="sections-table-container">
                {loading ? (
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading...</p>
                    </div>
                ) : sections.length === 0 ? (
                    <div className="empty-state">
                        <FaDoorOpen />
                        <p>No sections found</p>
                    </div>
                ) : (
                    <table className="sections-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Section Name</th>
                                <th>Year Level</th>
                                <th>Room Number</th>
                                <th>Capacity</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sections.map((section) => (
                                <tr key={section.section_id}>
                                    <td>{section.section_id}</td>
                                    <td>
                                        <strong>{section.section_name}</strong>
                                    </td>
                                    <td>
                                        {section.grade_level === 1
                                            ? "1st"
                                            : section.grade_level === 2
                                            ? "2nd"
                                            : section.grade_level === 3
                                            ? "3rd"
                                            : `${section.grade_level}th`}{" "}
                                        Year
                                    </td>
                                    <td>{section.room_number || "N/A"}</td>
                                    <td>{section.capacity}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn btn-edit"
                                                onClick={() =>
                                                    handleEdit(section)
                                                }
                                            >
                                                <FaEdit />
                                                Edit
                                            </button>
                                            <button
                                                className="btn btn-archive"
                                                onClick={() =>
                                                    handleDelete(
                                                        section.section_id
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
                        className="section-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>
                                <FaDoorOpen />
                                {editingSection
                                    ? "Edit Section"
                                    : "Add New Section"}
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
                                        <label>Section Name *</label>
                                        <input
                                            type="text"
                                            value={formData.section_name}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    section_name:
                                                        e.target.value,
                                                })
                                            }
                                            required
                                            placeholder="e.g., Section A"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Year Level *</label>
                                        <select
                                            value={formData.grade_level}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    grade_level: e.target.value,
                                                })
                                            }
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
                                        <label>Room Number</label>
                                        <input
                                            type="text"
                                            value={formData.room_number}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    room_number: e.target.value,
                                                })
                                            }
                                            placeholder="e.g., Room 101"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Capacity</label>
                                        <input
                                            type="number"
                                            value={formData.capacity}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    capacity: e.target.value,
                                                })
                                            }
                                            min="1"
                                            max="100"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Academic Year *</label>
                                        <input
                                            type="text"
                                            value={formData.academic_year}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    academic_year:
                                                        e.target.value,
                                                })
                                            }
                                            placeholder="e.g., 2024-2025"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="button-group">
                                    <button
                                        type="submit"
                                        className="btn-submit"
                                    >
                                        Save Section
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

export default SectionList;
