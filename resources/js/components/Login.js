import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaLock, FaSignInAlt, FaGraduationCap } from "react-icons/fa";
import "../../sass/components/login.scss";

const Login = ({ onLoginSuccess }) => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: "",
        password: "",
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            await window.getCsrfCookie();
            const response = await window.axios.post(
                "/api/admin/login",
                formData
            );

            if (response.data.success) {
                localStorage.setItem(
                    "admin",
                    JSON.stringify(response.data.data)
                );
                if (onLoginSuccess) {
                    onLoginSuccess(response.data.data);
                }
                navigate("/dashboard");
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 items-center justify-center p-12">
                <div className="text-white text-center max-w-md">
                    <div className="mb-8">
                        <FaGraduationCap className="text-9xl mx-auto mb-6 animate-pulse" />
                    </div>
                    <h1 className="text-5xl font-bold mb-4">
                        School Attendance
                    </h1>
                    <h2 className="text-3xl font-light mb-6">
                        Management System
                    </h2>
                    <p className="text-xl opacity-90">
                        Modern, Secure & Efficient
                    </p>
                    <div className="mt-12 grid grid-cols-3 gap-4 text-sm">
                        <div className="bg-white/10 backdrop-blur rounded-lg p-4">
                            <div className="text-3xl font-bold">100%</div>
                            <div className="opacity-80">Secure</div>
                        </div>
                        <div className="bg-white/10 backdrop-blur rounded-lg p-4">
                            <div className="text-3xl font-bold">24/7</div>
                            <div className="opacity-80">Access</div>
                        </div>
                        <div className="bg-white/10 backdrop-blur rounded-lg p-4">
                            <div className="text-3xl font-bold">Fast</div>
                            <div className="opacity-80">Tracking</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 lg:p-12">
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full mb-4">
                                <FaUser className="text-white text-2xl" />
                            </div>
                            <h2 className="text-3xl font-bold text-gray-800 mb-2">
                                Welcome Back
                            </h2>
                            <p className="text-gray-500">
                                Sign in to your admin account
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Username
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <FaUser className="text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                                        placeholder="Enter your username"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <FaLock className="text-gray-400" />
                                    </div>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                                        placeholder="Enter your password"
                                        required
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded">
                                    <p className="text-sm">{error}</p>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                            >
                                {loading ? (
                                    <>
                                        <svg
                                            className="animate-spin h-5 w-5 mr-3"
                                            viewBox="0 0 24 24"
                                        >
                                            <circle
                                                className="opacity-25"
                                                cx="12"
                                                cy="12"
                                                r="10"
                                                stroke="currentColor"
                                                strokeWidth="4"
                                                fill="none"
                                            ></circle>
                                            <path
                                                className="opacity-75"
                                                fill="currentColor"
                                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                            ></path>
                                        </svg>
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        <FaSignInAlt className="mr-2" />
                                        Sign In
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-6 text-center">
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-200"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-4 bg-white text-gray-500">
                                        Default Credentials
                                    </span>
                                </div>
                            </div>
                            <div className="mt-4 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                                <p>
                                    <span className="font-semibold">
                                        Username:
                                    </span>{" "}
                                    admin
                                </p>
                                <p>
                                    <span className="font-semibold">
                                        Password:
                                    </span>{" "}
                                    admin123
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
