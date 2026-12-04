import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Mail, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await axios.post(`${API_BASE_URL}/api/auth/forgot-password`, null, {
        params: { email }
      });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset email. Please try again.');
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-surface dark:bg-gradient-to-br dark:from-spenceDarker dark:via-spencePrimary dark:to-spenceDarker bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="bg-surface-bright rounded-2xl shadow-xl p-8 border border-line text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-emerald-100 dark:bg-emerald-950/60 p-3 rounded-full">
                <CheckCircle className="h-12 w-12 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-on-surface mb-2">Check Your Email</h2>
            <p className="text-on-surface-variant mb-6">
              If an account exists with that email, we've sent password reset instructions.
            </p>
            <Link to="/login" className="text-blue-600 dark:text-indigo-400 hover:text-blue-700 dark:hover:text-indigo-300 font-medium">
              Back to Login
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
          <Link to="/login" className="inline-flex items-center text-blue-600 dark:text-indigo-400 hover:text-blue-700 dark:hover:text-indigo-300 mb-8 transition-colors">
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Login
          </Link>
          <div className="flex justify-center mb-6">
            <Link to="/" className="inline-block">
              <img src="/jobhub-logo.png" alt="JobHub Logo" className="h-10 w-auto object-contain" />
            </Link>
          </div>
          <h2 className="text-3xl font-bold text-on-surface mb-2">Forgot Password</h2>
          <p className="text-on-surface-variant">Enter your email and we'll send you a reset link</p>
        </div>
        <div className="bg-surface-bright rounded-2xl shadow-xl p-8 border border-line">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-on-surface-variant mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant h-5 w-5" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-line bg-surface text-on-surface placeholder-on-surface-variant rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter your email"
                />
              </div>
            </div>
            {error && (
              <div className="flex items-center text-rose-600 dark:text-rose-400 text-sm">
                <AlertCircle className="h-4 w-4 mr-2" />
                {error}
              </div>
            )}
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors duration-200">
              Send Reset Link
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
