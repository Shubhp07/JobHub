import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const ResetPassword = () => {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [reset, setReset] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setError('');
    try {
      await axios.post(`${API_BASE_URL}/api/auth/reset-password`, null, {
        params: { token, newPassword: password }
      });
      setReset(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. The link may have expired.');
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-surface dark:bg-gradient-to-br dark:from-spenceDarker dark:via-spencePrimary dark:to-spenceDarker bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="bg-surface-bright rounded-2xl shadow-xl p-8 border border-line text-center">
          <AlertCircle className="h-12 w-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-on-surface mb-2">Invalid Reset Link</h2>
          <p className="text-on-surface-variant mb-6">This password reset link is invalid or expired.</p>
          <Link to="/forgot-password" className="text-blue-600 dark:text-indigo-400 hover:text-blue-700 dark:hover:text-indigo-300 font-medium">Request a new reset link</Link>
        </div>
      </div>
    );
  }

  if (reset) {
    return (
      <div className="min-h-screen bg-surface dark:bg-gradient-to-br dark:from-spenceDarker dark:via-spencePrimary dark:to-spenceDarker bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="bg-surface-bright rounded-2xl shadow-xl p-8 border border-line text-center">
          <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-on-surface mb-2">Password Reset!</h2>
          <p className="text-on-surface-variant mb-6">Your password has been successfully reset.</p>
          <Link to="/login" className="inline-block bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-semibold">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface dark:bg-gradient-to-br dark:from-spenceDarker dark:via-spencePrimary dark:to-spenceDarker bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <Link to="/" className="inline-block">
              <img src="/jobhub-logo.png" alt="JobHub Logo" className="h-10 w-auto object-contain" />
            </Link>
          </div>
          <h2 className="text-3xl font-bold text-on-surface mb-2">Reset Password</h2>
          <p className="text-on-surface-variant">Enter your new password</p>
        </div>
        <div className="bg-surface-bright rounded-2xl shadow-xl p-8 border border-line">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-2">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant h-5 w-5" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 border border-line bg-surface text-on-surface placeholder-on-surface-variant rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="New password"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant hover:text-on-surface">
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-2">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant h-5 w-5" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-line bg-surface text-on-surface placeholder-on-surface-variant rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Confirm new password"
                />
              </div>
            </div>
            {error && (
              <div className="flex items-center text-rose-600 dark:text-rose-400 text-sm">
                <AlertCircle className="h-4 w-4 mr-2" />
                {error}
              </div>
            )}
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors">Reset Password</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
