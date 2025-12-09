import React, { useState, useEffect } from "react";
import { FaBuilding, FaPlus, FaEdit, FaTrash } from "react-icons/fa";
import "../../sass/components/departmentlist.scss";

const DepartmentList = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingDepartment, setEditingDepartment] = useState(null);
    const [formData, setFormData] = useState({
        department_name: "",
        department_code: "",
        description: "",
        status: "active",
    });

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            setLoading(true);
            const response = await window.axios.get("/api/admin/departments");
            setDepartments(response.data.data);
        } catch (error) {
            console.error("Failed to fetch departments", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingDepartment) {
                await window.axios.put(
                    `/api/admin/departments/${editingDepartment.department_id}`,
                    formData
                );
            } else {
                await window.axios.post("/api/admin/departments", formData);
            }
            setShowForm(false);
            resetForm();
            fetchDepartments();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save department");
        }
    };

    const handleEdit = (department) => {
        setEditingDepartment(department);
        setFormData({
            department_name: department.department_name,
            department_code: department.department_code,
            description: department.description || "",
            status: department.status,
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this department?"))
            return;
        try {
            await window.axios.delete(`/api/admin/departments/${id}`);
            fetchDepartments();
        } catch (error) {
            alert("Failed to delete department");
        }
    };

    const resetForm = () => {
        setFormData({
            department_name: "",
            department_code: "",
            description: "",
            status: "active",
        });
        setEditingDepartment(null);
    };

    return (
        <div className="departments-container">
            <div className="departments-header">
                <div className="header-content">
                    <h1>
                        <FaBuilding />
                        Departments Management
                    </h1>
                    <p>Manage academic departments and organizational units</p>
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
                        Add Department
                    </button>
                </div>
            </div>

            <div className="departments-table-container">
                <div className="table-wrapper">
                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner"></div>
                            <p>Loading departments...</p>
                        </div>
                    ) : departments.length === 0 ? (
                        <div className="empty-state">
                            <FaBuilding />
                            <p>
                                No departments found. Add your first department!
                            </p>
                        </div>
                    ) : (
                        <table className="departments-table">
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Department Name</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {departments.map((department) => (
                                    <tr key={department.department_id}>
                                        <td className="code-badge">
                                            {department.department_code}
                                        </td>
                                        <td className="department-name">
                                            {department.department_name}
                                        </td>
                                        <td className="description">
                                            {department.description ||
                                                "No description"}
                                        </td>
                                        <td>
                                            <span
                                                className={`status-badge ${department.status}`}
                                            >
                                                {department.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className="btn-edit"
                                                    onClick={() =>
                                                        handleEdit(department)
                                                    }
                                                    title="Edit"
                                                >
                                                    <FaEdit />
                                                </button>
                                                <button
                                                    className="btn-delete"
                                                    onClick={() =>
                                                        handleDelete(
                                                            department.department_id
                                                        )
                                                    }
                                                    title="Delete"
                                                >
                                                    <FaTrash />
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
                        className="department-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>
                                <FaBuilding />
                                {editingDepartment
                                    ? "Edit Department"
                                    : "Add New Department"}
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
                                        <label>Department Name *</label>
                                        <input
                                            type="text"
                                            value={formData.department_name}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    department_name:
                                                        e.target.value,
                                                })
                                            }
                                            required
                                            placeholder="e.g., Computer Science"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Department Code *</label>
                                        <input
                                            type="text"
                                            value={formData.department_code}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    department_code:
                                                        e.target.value.toUpperCase(),
                                                })
                                            }
                                            required
                                            placeholder="e.g., CS"
                                            maxLength="10"
                                        />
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
                                            placeholder="Brief description of the department"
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
                                        Save Department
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

export default DepartmentList;
