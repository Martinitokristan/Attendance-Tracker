import React, { useState, useEffect } from "react";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts";
import {
    FaChartLine,
    FaUserCheck,
    FaUserTimes,
    FaCalendarAlt,
    FaGraduationCap,
    FaChalkboardTeacher,
    FaBook,
    FaUsers,
} from "react-icons/fa";
import "../../sass/components/analytics.scss";

const Analytics = () => {
    const [timeRange, setTimeRange] = useState("present");
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalTeachers: 0,
        totalSubjects: 0,
        totalSections: 0,
    });
    const [attendanceData, setAttendanceData] = useState([]);
    const [statusData, setStatusData] = useState([]);

    useEffect(() => {
        fetchAnalytics();
    }, [timeRange]);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            // Fetch overview stats
            const [students, teachers, subjects, sections] = await Promise.all([
                window.axios.get("/api/admin/students"),
                window.axios.get("/api/admin/teachers"),
                window.axios.get("/api/admin/subjects"),
                window.axios.get("/api/admin/sections"),
            ]);

            setStats({
                totalStudents: students.data.data.length,
                totalTeachers: teachers.data.data.length,
                totalSubjects: subjects.data.data.length,
                totalSections: sections.data.data.length,
            });

            // Fetch attendance data based on time range
            const dateRange = getDateRange(timeRange);

            // Fetch daily analytics from database
            const dailyAnalyticsRes = await window.axios.get(
                "/api/admin/attendance/daily/analytics",
                { params: dateRange }
            );

            const dailyData = dailyAnalyticsRes.data.data;

            // Fetch overall statistics
            const statsRes = await window.axios.get(
                "/api/admin/attendance/statistics/summary",
                { params: dateRange }
            );

            const statsData = statsRes.data.data;

            // Process attendance data for pie chart
            setStatusData([
                {
                    name: "Present",
                    value: statsData.present || 0,
                    color: "#10b981",
                },
                {
                    name: "Absent",
                    value: statsData.absent || 0,
                    color: "#ef4444",
                },
                { name: "Late", value: statsData.late || 0, color: "#f59e0b" },
                {
                    name: "Excused",
                    value: statsData.excused || 0,
                    color: "#6366f1",
                },
            ]);

            // Process daily data for trend charts
            setAttendanceData(processDailyData(dailyData, timeRange));
        } catch (error) {
            console.error("Failed to fetch analytics:", error);
        } finally {
            setLoading(false);
        }
    };

    const getDateRange = (range) => {
        const end = new Date();
        const start = new Date();

        switch (range) {
            case "present":
                // Show today's data only
                break;
            case "week":
                start.setDate(end.getDate() - 7);
                break;
            case "month":
                start.setMonth(end.getMonth() - 1);
                break;
            case "year":
                start.setFullYear(end.getFullYear() - 1);
                break;
        }

        return {
            start_date: start.toISOString().split("T")[0],
            end_date: end.toISOString().split("T")[0],
        };
    };

    const processDailyData = (dailyData, range) => {
        if (!dailyData || dailyData.length === 0) {
            return [];
        }

        return dailyData.map((day) => {
            const date = new Date(day.date);
            let displayDate;

            switch (range) {
                case "week":
                    displayDate = date.toLocaleDateString("en-US", {
                        weekday: "short",
                    });
                    break;
                case "month":
                    displayDate = date.getDate();
                    break;
                case "year":
                    displayDate = date.toLocaleDateString("en-US", {
                        month: "short",
                    });
                    break;
                default:
                    displayDate = day.date;
            }

            return {
                date: displayDate,
                present: parseInt(day.present) || 0,
                absent: parseInt(day.absent) || 0,
                late: parseInt(day.late) || 0,
                excused: parseInt(day.excused) || 0,
                total: parseInt(day.total) || 0,
            };
        });
    };

    const COLORS = ["#10b981", "#ef4444", "#f59e0b", "#6366f1"];

    return (
        <div className="analytics-container">
            <div className="analytics-header">
                <div className="header-content">
                    <h1>
                        <FaChartLine />
                        Analytics Dashboard
                    </h1>
                    <p>Overview of attendance and system statistics</p>
                </div>
                <div className="time-filter">
                    <label htmlFor="timeRangeSelect">Time Period:</label>
                    <select
                        id="timeRangeSelect"
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        className="time-select"
                    >
                        <option value="present">Present (Today)</option>
                        <option value="week">Last Week</option>
                        <option value="month">Last Month</option>
                        <option value="year">Last Year</option>
                    </select>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon students">
                        <FaGraduationCap />
                    </div>
                    <div className="stat-details">
                        <p className="stat-label">Total Students</p>
                        <p className="stat-value">{stats.totalStudents}</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon teachers">
                        <FaChalkboardTeacher />
                    </div>
                    <div className="stat-details">
                        <p className="stat-label">Total Teachers</p>
                        <p className="stat-value">{stats.totalTeachers}</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon subjects">
                        <FaBook />
                    </div>
                    <div className="stat-details">
                        <p className="stat-label">Total Subjects</p>
                        <p className="stat-value">{stats.totalSubjects}</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon sections">
                        <FaUsers />
                    </div>
                    <div className="stat-details">
                        <p className="stat-label">Total Sections</p>
                        <p className="stat-value">{stats.totalSections}</p>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="charts-grid">
                <div className="chart-card">
                    <h3>
                        <FaChartLine />
                        Attendance Trend
                    </h3>
                    {loading ? (
                        <div className="loading">Loading...</div>
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={attendanceData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line
                                    type="monotone"
                                    dataKey="present"
                                    stroke="#10b981"
                                    strokeWidth={2}
                                    name="Present"
                                />
                                <Line
                                    type="monotone"
                                    dataKey="absent"
                                    stroke="#ef4444"
                                    strokeWidth={2}
                                    name="Absent"
                                />
                                <Line
                                    type="monotone"
                                    dataKey="late"
                                    stroke="#f59e0b"
                                    strokeWidth={2}
                                    name="Late"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className="chart-card">
                    <h3>
                        <FaUserCheck />
                        Attendance Status Distribution
                    </h3>
                    {loading ? (
                        <div className="loading">Loading...</div>
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, value }) =>
                                        `${name}: ${value}`
                                    }
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={entry.color}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className="chart-card full-width">
                    <h3>
                        <FaCalendarAlt />
                        Attendance Comparison
                    </h3>
                    {loading ? (
                        <div className="loading">Loading...</div>
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={attendanceData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar
                                    dataKey="present"
                                    fill="#10b981"
                                    name="Present"
                                />
                                <Bar
                                    dataKey="absent"
                                    fill="#ef4444"
                                    name="Absent"
                                />
                                <Bar
                                    dataKey="late"
                                    fill="#f59e0b"
                                    name="Late"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Analytics;
