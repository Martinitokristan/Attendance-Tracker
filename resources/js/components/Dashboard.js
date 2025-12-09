import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    FaClipboardList,
    FaChartBar,
    FaUserGraduate,
    FaArchive,
    FaKey,
    FaSignOutAlt,
    FaChalkboardTeacher,
    FaBook,
    FaDoorOpen,
    FaBuilding,
    FaCalendarAlt,
    FaBars,
    FaTimes,
    FaUser,
    FaGraduationCap,
    FaClock,
    FaChartLine,
    FaChevronDown,
    FaUsers,
    FaClipboard,
} from "react-icons/fa";
import "../../sass/components/dashboard.scss";

const Dashboard = ({ onLogout, admin, children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [showAdminMenu, setShowAdminMenu] = useState(false);
    const [openDropdowns, setOpenDropdowns] = useState({});
    const adminMenuRef = useRef(null);

    // Close admin menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                adminMenuRef.current &&
                !adminMenuRef.current.contains(event.target)
            ) {
                setShowAdminMenu(false);
            }
        };

        if (showAdminMenu) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showAdminMenu]);

    // Close admin menu when sidebar is toggled
    useEffect(() => {
        setShowAdminMenu(false);
    }, [sidebarOpen]);

    const menuGroups = [
        {
            id: "analytics",
            name: "Dashboard",
            icon: FaChartLine,
            path: "/dashboard",
        },
        {
            id: "attendance-group",
            name: "Attendance",
            icon: FaClipboard,
            isGroup: true,
            items: [
                {
                    id: "attendance",
                    name: "Mark Attendance",
                    icon: FaClipboardList,
                    path: "/attendance/marking",
                },
                {
                    id: "reports",
                    name: "Reports",
                    icon: FaChartBar,
                    path: "/attendance/reports",
                },
            ],
        },
        {
            id: "management-group",
            name: "Management",
            icon: FaUsers,
            isGroup: true,
            items: [
                {
                    id: "students",
                    name: "Students",
                    icon: FaUserGraduate,
                    path: "/students",
                },
                {
                    id: "teachers",
                    name: "Teachers",
                    icon: FaChalkboardTeacher,
                    path: "/teachers",
                },
                {
                    id: "subjects",
                    name: "Subjects",
                    icon: FaBook,
                    path: "/subjects",
                },
                {
                    id: "sections",
                    name: "Sections",
                    icon: FaDoorOpen,
                    path: "/sections",
                },
                {
                    id: "departments",
                    name: "Departments",
                    icon: FaBuilding,
                    path: "/departments",
                },
            ],
        },
        {
            id: "academic-group",
            name: "Academic",
            icon: FaCalendarAlt,
            isGroup: true,
            items: [
                {
                    id: "schedules",
                    name: "Schedules",
                    icon: FaClock,
                    path: "/schedules",
                },
                {
                    id: "enrollments",
                    name: "Enrollments",
                    icon: FaCalendarAlt,
                    path: "/enrollments",
                },
            ],
        },
        {
            id: "archive",
            name: "Archive",
            icon: FaArchive,
            path: "/archive",
        },
    ];

    const toggleDropdown = (groupId) => {
        setOpenDropdowns((prev) => ({
            ...prev,
            [groupId]: !prev[groupId],
        }));
    };

    const isGroupActive = (items) => {
        return items?.some((item) => location.pathname === item.path);
    };

    const getCurrentPageName = () => {
        for (const group of menuGroups) {
            if (group.path === location.pathname) return group.name;
            if (group.items) {
                const item = group.items.find(
                    (i) => i.path === location.pathname
                );
                if (item) return item.name;
            }
        }
        return "Dashboard";
    };

    const handleLogout = async () => {
        try {
            await window.getCsrfCookie();
            await window.axios.post("/api/admin/logout");
            localStorage.removeItem("admin");
            onLogout();
        } catch (error) {
            console.error("Logout failed:", error);
            localStorage.removeItem("admin");
            onLogout();
        }
    };

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <div
                className={`bg-gradient-to-b from-indigo-800 to-indigo-900 text-white transition-all duration-300 ${
                    sidebarOpen ? "w-64" : "w-20"
                } flex flex-col`}
            >
                {/* Logo & Toggle */}
                <div className="p-4 flex items-center justify-between border-b border-indigo-700">
                    {sidebarOpen ? (
                        <>
                            <div className="flex items-center gap-2">
                                <FaGraduationCap className="text-2xl" />
                                <span className="font-bold text-lg">SAMS</span>
                            </div>
                            <button
                                onClick={() => setSidebarOpen(false)}
                                className="p-1 hover:bg-indigo-700 rounded"
                            >
                                <FaTimes />
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="mx-auto p-1 hover:bg-indigo-700 rounded"
                        >
                            <FaBars />
                        </button>
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-4">
                    {menuGroups.map((group) => {
                        if (group.isGroup) {
                            const GroupIcon = group.icon;
                            const isOpen = openDropdowns[group.id];
                            const hasActiveItem = isGroupActive(group.items);

                            return (
                                <div key={group.id}>
                                    {/* Group Header */}
                                    <button
                                        onClick={() =>
                                            sidebarOpen &&
                                            toggleDropdown(group.id)
                                        }
                                        className={`w-full flex items-center gap-3 px-4 py-3 transition-colors ${
                                            hasActiveItem
                                                ? "bg-indigo-700/30"
                                                : "hover:bg-indigo-700/50"
                                        }`}
                                        title={!sidebarOpen ? group.name : ""}
                                    >
                                        <GroupIcon className="text-xl flex-shrink-0" />
                                        {sidebarOpen && (
                                            <>
                                                <span className="font-medium flex-1 text-left">
                                                    {group.name}
                                                </span>
                                                <FaChevronDown
                                                    className={`text-sm transition-transform duration-200 ${
                                                        isOpen
                                                            ? "rotate-180"
                                                            : ""
                                                    }`}
                                                />
                                            </>
                                        )}
                                    </button>

                                    {/* Dropdown Items */}
                                    {sidebarOpen && isOpen && (
                                        <div className="bg-indigo-900/50">
                                            {group.items.map((item) => {
                                                const ItemIcon = item.icon;
                                                const isActive =
                                                    location.pathname ===
                                                    item.path;
                                                return (
                                                    <button
                                                        key={item.id}
                                                        onClick={() =>
                                                            navigate(item.path)
                                                        }
                                                        className={`w-full flex items-center gap-3 pl-12 pr-4 py-2.5 transition-colors ${
                                                            isActive
                                                                ? "bg-indigo-700 border-l-4 border-white"
                                                                : "hover:bg-indigo-700/50"
                                                        }`}
                                                    >
                                                        <ItemIcon className="text-base flex-shrink-0" />
                                                        <span className="font-medium text-sm">
                                                            {item.name}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        } else {
                            // Single menu item (not a group)
                            const Icon = group.icon;
                            const isActive = location.pathname === group.path;
                            return (
                                <button
                                    key={group.id}
                                    onClick={() => navigate(group.path)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 transition-colors ${
                                        isActive
                                            ? "bg-indigo-700 border-l-4 border-white"
                                            : "hover:bg-indigo-700/50"
                                    }`}
                                    title={!sidebarOpen ? group.name : ""}
                                >
                                    <Icon className="text-xl flex-shrink-0" />
                                    {sidebarOpen && (
                                        <span className="font-medium">
                                            {group.name}
                                        </span>
                                    )}
                                </button>
                            );
                        }
                    })}
                </nav>

                {/* Admin Account Section */}
                <div className="border-t border-indigo-700">
                    <div className="p-4 relative" ref={adminMenuRef}>
                        <button
                            onClick={() => setShowAdminMenu(!showAdminMenu)}
                            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-indigo-700/50 transition-colors"
                        >
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center flex-shrink-0">
                                <FaUser className="text-white" />
                            </div>
                            {sidebarOpen && (
                                <div className="flex-1 text-left">
                                    <div className="font-semibold">
                                        {admin?.username}
                                    </div>
                                    <div className="text-xs text-indigo-300">
                                        Administrator
                                    </div>
                                </div>
                            )}
                        </button>

                        {/* Admin Dropdown Menu */}
                        {showAdminMenu && (
                            <div
                                className={`mt-2 bg-indigo-700 rounded-lg overflow-hidden shadow-lg ${
                                    !sidebarOpen
                                        ? "absolute bottom-full left-20 mb-2 w-48 z-50"
                                        : ""
                                }`}
                            >
                                <button
                                    onClick={() => {
                                        setShowChangePassword(true);
                                        setShowAdminMenu(false);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-indigo-600 transition-colors"
                                >
                                    <FaKey />
                                    <span>Change Password</span>
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-600 transition-colors"
                                >
                                    <FaSignOutAlt />
                                    <span>Logout</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top Header */}
                <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">
                                {getCurrentPageName()}
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                School Attendance Management System
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <div className="text-sm font-medium text-gray-700">
                                    {admin?.username || "Admin"}
                                </div>
                                <div className="text-xs text-gray-500">
                                    {admin?.email || "admin@school.com"}
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto p-6">
                    <div className="max-w-7xl mx-auto">{children}</div>
                </main>
            </div>

            {/* Change Password Modal */}
            {showChangePassword && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Change Password</h2>
                        <p>Change password functionality coming soon...</p>
                        <button onClick={() => setShowChangePassword(false)}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
