
import {
  Search,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowLeft,
  LogIn,
  AlertCircle,
} from "lucide-react";
import axios from "axios";
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE_URL } from "../config";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/login`,
        formData,
        { withCredentials: true, headers: { "Content-Type": "application/json" } }
      );

      if (response.status === 200) {
        const {
          accessToken,
          refreshToken,
          userType,
          email,
          userId,
          fullName,
          profilePicture,
          profileCompleted,
        } = response.data;

        const userData = { fullName, email, userType, userId, profilePicture, profileCompleted };
        localStorage.setItem("token", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
        localStorage.setItem("user", JSON.stringify(userData));

        // ✅ Update AuthContext so isAuthenticated becomes true immediately
        login(userData);

        const role = (userType || "").trim().toUpperCase();

        if (role === "JOBSEEKER") {
          navigate("/dashboard/jobseeker");
        } else if (role === "ADMIN") {
          navigate("/dashboard/admin");
        } else if (role === "EMPLOYER") {
          navigate("/dashboard/employer");
        } else {
          navigate("/");
        }
      }
    } catch (error) {
      console.error("Login failed:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Server error during login.");
    }
  };

  return (
    <div className="min-h-screen bg-surface dark:bg-gradient-to-br dark:from-spenceDarker dark:via-spencePrimary dark:to-spenceDarker bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center text-blue-600 dark:text-indigo-400 hover:text-blue-700 dark:hover:text-indigo-300 mb-8 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Home
          </Link>
          <div className="flex justify-center mb-6">
            <Link to="/" className="flex items-center">
              <img src="/jobhub-logo.png" alt="JobHub Logo" className="h-10 w-auto object-contain" />
            </Link>
          </div>
          <h2 className="text-3xl font-bold text-on-surface mb-2">
            Welcome Back
          </h2>
          <p className="text-on-surface-variant">
            Sign in to your account to continue your job search
          </p>
        </div>

        <div className="bg-surface-bright rounded-2xl shadow-xl p-8 border border-line">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-on-surface-variant mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant h-5 w-5" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-line bg-surface text-on-surface placeholder-on-surface-variant rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-on-surface-variant mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant h-5 w-5" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-12 py-3 border border-line bg-surface text-on-surface placeholder-on-surface-variant rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-surface border-line rounded focus:ring-indigo-500 focus:ring-2"
                />
                <label
                  htmlFor="rememberMe"
                  className="ml-2 text-sm text-on-surface-variant"
                >
                  Remember me
                </label>
              </div>
              <Link
                to="/forgot-password"
                className="text-sm text-blue-600 dark:text-indigo-400 hover:text-blue-700 dark:hover:text-indigo-300 font-medium transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center"
            >
              <LogIn className="h-5 w-5 mr-2" />
              Sign In
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-line" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-surface-bright text-on-surface-variant">
                  Or continue with
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="flex justify-center">
              <button
                onClick={() => {
                  window.location.href =
                    `${API_BASE_URL}/oauth2/authorization/google`;
                }}
                className="w-full inline-flex justify-center py-3 px-4 border border-line rounded-lg shadow-sm bg-surface text-sm font-medium text-on-surface-variant hover:bg-surface-variant transition-colors"
              >
                <svg
                  className="h-5 w-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M21.35 11.1H12v2.8h5.4c-.7 2.1-2.6 3.5-5.4 3.5a6 6 0 1 1 0-12c1.6 0 3 .6 4.1 1.6l2.1-2.1C16.8 3.3 14.6 2.5 12 2.5a9.5 9.5 0 1 0 0 19c5.4 0 9.5-4.4 9.5-9.5 0-.7-.1-1.3-.2-1.9z" />
                </svg>
                <span className="ml-2">Google</span>
              </button>
            </div>

            <button
              type="button"
              className="w-full inline-flex justify-center py-3 px-4 border border-line rounded-lg shadow-sm bg-surface text-sm font-medium text-on-surface-variant hover:bg-surface-variant transition-colors"
              disabled
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M13.397 20.997v-8.196h2.765l.411-3.209h-3.176V7.548c0-.926.258-1.56 1.587-1.56h1.684V3.127A22.336 22.336 0 0 0 14.201 3c-2.444 0-4.122 1.492-4.122 4.231v2.355H7.332v3.209h2.753v8.202h3.312z" />
              </svg>
              <span className="ml-2">Facebook</span>
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-on-surface-variant">
              Don't have an account?{" "}
              <Link
                to="/signin"
                className="text-blue-600 dark:text-indigo-400 hover:text-blue-700 dark:hover:text-indigo-300 font-medium transition-colors"
              >
                Create one here
              </Link>
            </p>
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-indigo-950/50 border border-blue-200 dark:border-indigo-800 rounded-lg p-4">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-blue-600 dark:text-indigo-400 mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-sm text-blue-800 dark:text-indigo-200">
              <p className="font-medium mb-1">Your account is secure</p>
              <p>
                We use industry-standard encryption to protect your personal
                information and job search data.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
