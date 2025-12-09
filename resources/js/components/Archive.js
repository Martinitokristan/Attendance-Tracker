import React, { useState, useEffect } from "react";
import {
    FaTrashRestore,
    FaTrash,
    FaArchive,
    FaUserGraduate,
    FaChalkboardTeacher,
    FaBook,
    FaDoorOpen,
    FaCalendarAlt,
    FaClipboardList,
} from "react-icons/fa";
import axios from "axios";
import "../../sass/components/archive.scss";

const Archive = () => {
    const [activeTab, setActiveTab] = useState("students");
    const [archivedData, setArchivedData] = useState([]);
    const [loading, setLoading] = useState(false);

    const tabs = [
        { id: "students", label: "Students", icon: FaUserGraduate },
        { id: "teachers", label: "Teachers", icon: FaChalkboardTeacher },
        { id: "subjects", label: "Subjects", icon: FaBook },
        { id: "sections", label: "Sections", icon: FaDoorOpen },
        { id: "enrollments", label: "Enrollments", icon: FaCalendarAlt },
        { id: "schedules", label: "Schedules", icon: FaClipboardList },
    ];

    useEffect(() => {
        fetchArchived();
    }, [activeTab]);

    const fetchArchived = async () => {
        setLoading(true);
        try {
            const response = await axios.get(
                `/api/admin/${activeTab}/archived/all`
            );
            setArchivedData(response.data.data || []);
        } catch (error) {
            console.error("Failed to fetch archived data:", error);
            setArchivedData([]);
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (id) => {
        if (!confirm("Are you sure you want to restore this item?")) return;

        try {
            await axios.post(`/api/admin/${activeTab}/${id}/restore`);
            alert("Item restored successfully");
            fetchArchived();
        } catch (error) {
            alert("Failed to restore item");
        }
    };

    const handlePermanentDelete = async (id) => {
        if (
            !confirm(
                "Are you sure you want to PERMANENTLY delete this item? This action cannot be undone!"
            )
        )
            return;

        try {
            await axios.delete(`/api/admin/${activeTab}/${id}/force-delete`);
            alert("Item permanently deleted");
            fetchArchived();
        } catch (error) {
            alert("Failed to delete item");
        }
    };

    const renderTableHeaders = () => {
        switch (activeTab) {
            case "students":
                return (
                    <>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Year Level</th>
                        <th>Deleted At</th>
                        <th>Actions</th>
                    </>
                );
            case "teachers":
                return (
                    <>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Deleted At</th>
                        <th>Actions</th>
                    </>
                );
            case "subjects":
                return (
                    <>
                        <th>ID</th>
                        <th>Code</th>
                        <th>Name</th>
                        <th>Credits</th>
                        <th>Deleted At</th>
                        <th>Actions</th>
                    </>
                );
            case "sections":
                return (
                    <>
                        <th>ID</th>
                        <th>Section Name</th>
                        <th>Year Level</th>
                        <th>Room</th>
                        <th>Deleted At</th>
                        <th>Actions</th>
                    </>
                );
            case "enrollments":
                return (
                    <>
                        <th>ID</th>
                        <th>Student ID</th>
                        <th>Section ID</th>
                        <th>Academic Year</th>
                        <th>Deleted At</th>
                        <th>Actions</th>
                    </>
                );
            case "schedules":
                return (
                    <>
                        <th>ID</th>
                        <th>Section</th>
                        <th>Subject</th>
                        <th>Day</th>
                        <th>Deleted At</th>
                        <th>Actions</th>
                    </>
                );
            default:
                return null;
        }
    };

    const renderTableRow = (item) => {
        const idField =
            activeTab === "students"
                ? "student_id"
                : activeTab === "teachers"
                ? "teacher_id"
                : activeTab === "subjects"
                ? "subject_id"
                : activeTab === "sections"
                ? "section_id"
                : activeTab === "enrollments"
                ? "enrollment_id"
                : "schedule_id";

        switch (activeTab) {
            case "students":
                return (
                    <tr key={item.student_id}>
                        <td>{item.student_id}</td>
                        <td>
                            {item.first_name} {item.last_name}
                        </td>
                        <td>{item.email}</td>
                        <td>
                            {item.grade_level === 1
                                ? "1st"
                                : item.grade_level === 2
                                ? "2nd"
                                : item.grade_level === 3
                                ? "3rd"
                                : `${item.grade_level}th`}{" "}
                            Year
                        </td>
                        <td>
                            {new Date(item.deleted_at).toLocaleDateString()}
                        </td>
                        <td>
                            <div className="action-buttons">
                                <button
                                    onClick={() => handleRestore(item[idField])}
                                    className="btn btn-restore"
                                >
                                    <FaTrashRestore />
                                    Restore
                                </button>
                                <button
                                    onClick={() =>
                                        handlePermanentDelete(item[idField])
                                    }
                                    className="btn btn-delete-permanent"
                                >
                                    <FaTrash />
                                    Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                );
            case "teachers":
                return (
                    <tr key={item.teacher_id}>
                        <td>{item.teacher_id}</td>
                        <td>
                            {item.first_name} {item.last_name}
                        </td>
                        <td>{item.email}</td>
                        <td>{item.subject_specialization || "N/A"}</td>
                        <td>
                            {new Date(item.deleted_at).toLocaleDateString()}
                        </td>
                        <td>
                            <div className="action-buttons">
                                <button
                                    onClick={() => handleRestore(item[idField])}
                                    className="btn btn-restore"
                                >
                                    <FaTrashRestore />
                                    Restore
                                </button>
                                <button
                                    onClick={() =>
                                        handlePermanentDelete(item[idField])
                                    }
                                    className="btn btn-delete-permanent"
                                >
                                    <FaTrash />
                                    Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                );
            case "subjects":
                return (
                    <tr key={item.subject_id}>
                        <td>{item.subject_id}</td>
                        <td>
                            <span className="code-badge">
                                {item.subject_code}
                            </span>
                        </td>
                        <td>{item.subject_name}</td>
                        <td>{item.credits}</td>
                        <td>
                            {new Date(item.deleted_at).toLocaleDateString()}
                        </td>
                        <td>
                            <div className="action-buttons">
                                <button
                                    onClick={() => handleRestore(item[idField])}
                                    className="btn btn-restore"
                                >
                                    <FaTrashRestore />
                                    Restore
                                </button>
                                <button
                                    onClick={() =>
                                        handlePermanentDelete(item[idField])
                                    }
                                    className="btn btn-delete-permanent"
                                >
                                    <FaTrash />
                                    Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                );
            case "sections":
                return (
                    <tr key={item.section_id}>
                        <td>{item.section_id}</td>
                        <td>
                            <strong>{item.section_name}</strong>
                        </td>
                        <td>
                            {item.grade_level === 1
                                ? "1st"
                                : item.grade_level === 2
                                ? "2nd"
                                : item.grade_level === 3
                                ? "3rd"
                                : `${item.grade_level}th`}{" "}
                            Year
                        </td>
                        <td>{item.room_number}</td>
                        <td>
                            {new Date(item.deleted_at).toLocaleDateString()}
                        </td>
                        <td>
                            <div className="action-buttons">
                                <button
                                    onClick={() => handleRestore(item[idField])}
                                    className="btn btn-restore"
                                >
                                    <FaTrashRestore />
                                    Restore
                                </button>
                                <button
                                    onClick={() =>
                                        handlePermanentDelete(item[idField])
                                    }
                                    className="btn btn-delete-permanent"
                                >
                                    <FaTrash />
                                    Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                );
            case "enrollments":
                return (
                    <tr key={item.enrollment_id}>
                        <td>{item.enrollment_id}</td>
                        <td>{item.student_id}</td>
                        <td>{item.section_id}</td>
                        <td>{item.enrollment_date}</td>
                        <td>
                            {new Date(item.deleted_at).toLocaleDateString()}
                        </td>
                        <td>
                            <div className="action-buttons">
                                <button
                                    onClick={() => handleRestore(item[idField])}
                                    className="btn btn-restore"
                                >
                                    <FaTrashRestore />
                                    Restore
                                </button>
                                <button
                                    onClick={() =>
                                        handlePermanentDelete(item[idField])
                                    }
                                    className="btn btn-delete-permanent"
                                >
                                    <FaTrash />
                                    Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                );
            case "schedules":
                return (
                    <tr key={item.schedule_id}>
                        <td>{item.schedule_id}</td>
                        <td>{item.section_id}</td>
                        <td>{item.subject_id}</td>
                        <td>{item.day_of_week}</td>
                        <td>
                            {new Date(item.deleted_at).toLocaleDateString()}
                        </td>
                        <td>
                            <div className="action-buttons">
                                <button
                                    onClick={() => handleRestore(item[idField])}
                                    className="btn btn-restore"
                                >
                                    <FaTrashRestore />
                                    Restore
                                </button>
                                <button
                                    onClick={() =>
                                        handlePermanentDelete(item[idField])
                                    }
                                    className="btn btn-delete-permanent"
                                >
                                    <FaTrash />
                                    Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                );
            default:
                return null;
        }
    };

    return (
        <div className="archive-container">
            <div className="archive-header">
                <div className="header-content">
                    <h1>
                        <FaArchive />
                        Archive Management
                    </h1>
                    <p>Restore or permanently delete archived items</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="archive-tabs">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`tab-button ${
                                activeTab === tab.id ? "active" : ""
                            }`}
                        >
                            <Icon />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Table */}
            <div className="archive-table-container">
                {loading ? (
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading archived items...</p>
                    </div>
                ) : archivedData.length === 0 ? (
                    <div className="empty-state">
                        <FaArchive />
                        <p>No archived {activeTab} found</p>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="archive-table">
                            <thead>
                                <tr>{renderTableHeaders()}</tr>
                            </thead>
                            <tbody>
                                {archivedData.map((item) =>
                                    renderTableRow(item)
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Archive;
