import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";
import axios from "axios";
import { API_BASE_URL } from "../config";

const SignIn = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    userType: "JOBSEEKER",
    agreeToTerms: false,
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (formData.password !== formData.confirmPassword) {
    alert("Passwords do not match.");
    return;
  }

  if (!formData.agreeToTerms) {
    alert("Please agree to the Terms and Privacy Policy.");
    return;
  }

  try {
    const payload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      password: formData.password,
      // ✅ FIX #4: Java enum requires UPPERCASE — normalize before sending
      userType: formData.userType.toUpperCase(),
    };

    const response = await axios.post(
      `${API_BASE_URL}/api/auth/register`,
      payload,
      { withCredentials: true, headers: { "Content-Type": "application/json" } }
    );

    if (response.status === 200) {
      setShowSuccess(true);
    } else {
      alert("Registration failed. Please try again.");
    }
  } catch (error) {
    console.error("Registration error:", error.response?.data || error.message);
    alert(
      error.response?.data?.message || 
      "Server error during registration. Please try again."
    );
  }
};


  if (showSuccess) {
    return (
      <div className="min-h-screen bg-surface dark:bg-gradient-to-br dark:from-spenceDarker dark:via-spencePrimary dark:to-spenceDarker bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="bg-surface-bright rounded-2xl shadow-xl p-8 border border-line text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-emerald-100 dark:bg-emerald-950/60 p-3 rounded-full">
                <CheckCircle className="h-12 w-12 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-on-surface mb-2">Registration Successful!</h2>
            <p className="text-on-surface-variant mb-2">
              Your account has been created. Please check your email to verify your account before logging in.
            </p>
            <p className="text-sm text-on-surface-variant mb-6">
              Didn't receive the email? Check your spam folder or try again.
            </p>
            <Link
              to="/login"
              className="inline-block w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors duration-200"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
            Create Your Account
          </h2>
          <p className="text-on-surface-variant">
            Join thousands of professionals finding their dream jobs
          </p>
        </div>

        <div className="bg-surface-bright rounded-2xl shadow-xl p-8 border border-line">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* User Type Selection */}
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-3">
                I am a:
              </label>
              <div className="grid grid-cols-2 gap-3">
                {["jobseeker", "employer"].map((type) => (
                  <label key={type} className="relative">
                    <input
                      type="radio"
                      name="userType"
                      value={type}
                      checked={formData.userType === type}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        formData.userType === type
                          ? "border-blue-500 bg-blue-50 dark:bg-indigo-950/60 text-blue-700 dark:text-indigo-300"
                          : "border-line text-on-surface hover:border-on-surface-variant"
                      }`}
                    >
                      {type === "jobseeker" ? (
                        <User className="h-6 w-6 mx-auto mb-2" />
                      ) : (
                        <Search className="h-6 w-6 mx-auto mb-2" />
                      )}
                      <div className="text-sm font-medium text-center capitalize">
                        {type}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              {["firstName", "lastName"].map((name) => (
                <div key={name}>
                  <label
                    htmlFor={name}
                    className="block text-sm font-medium text-on-surface-variant mb-2"
                  >
                    {name === "firstName" ? "First Name" : "Last Name"}
                  </label>
                  <input
                    id={name}
                    name={name}
                    type="text"
                    required
                    value={formData[name]}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-line bg-surface text-on-surface placeholder-on-surface-variant rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder={name === "firstName" ? "John" : "Doe"}
                  />
                </div>
              ))}
            </div>

            {/* Email */}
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
                  className="w-full pl-10 pr-4 py-3 border border-line bg-surface text-on-surface placeholder-on-surface-variant rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="john@example.com"
                />
              </div>
            </div>

            {/* Passwords */}
            {["password", "confirmPassword"].map((field, i) => (
              <div key={field}>
                <label
                  htmlFor={field}
                  className="block text-sm font-medium text-on-surface-variant mb-2"
                >
                  {i === 0 ? "Password" : "Confirm Password"}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant h-5 w-5" />
                  <input
                    id={field}
                    name={field}
                    type={
                      field === "password"
                        ? showPassword
                          ? "text"
                          : "password"
                        : showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    required
                    value={formData[field]}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-12 py-3 border border-line bg-surface text-on-surface placeholder-on-surface-variant rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder={
                      i === 0
                        ? "Create a strong password"
                        : "Confirm your password"
                    }
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (field === "password") setShowPassword(!showPassword);
                      else setShowConfirmPassword(!showConfirmPassword);
                    }}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
                  >
                    {(
                      field === "password" ? showPassword : showConfirmPassword
                    ) ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            ))}

            {/* Terms Agreement */}
            <div className="flex items-start">
              <input
                id="agreeToTerms"
                name="agreeToTerms"
                type="checkbox"
                checked={formData.agreeToTerms}
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600 bg-surface border-line rounded focus:ring-indigo-500 focus:ring-2"
              />
              <div className="ml-3 text-sm">
                <label htmlFor="agreeToTerms" className="text-on-surface-variant">
                  I agree to the{" "}
                  <a
                    href="#"
                    className="text-blue-600 dark:text-indigo-400 hover:text-blue-700 dark:hover:text-indigo-300 font-medium"
                  >
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a
                    href="#"
                    className="text-blue-600 dark:text-indigo-400 hover:text-blue-700 dark:hover:text-indigo-300 font-medium"
                  >
                    Privacy Policy
                  </a>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!formData.agreeToTerms}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-surface-variant disabled:text-on-surface-variant disabled:cursor-not-allowed text-white py-3 px-4 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center"
            >
              <CheckCircle className="h-5 w-5 mr-2" />
              Create Account
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-on-surface-variant">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-blue-600 dark:text-indigo-400 hover:text-blue-700 dark:hover:text-indigo-300 font-medium transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
