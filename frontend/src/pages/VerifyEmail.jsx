import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage('Verification token is missing from the URL.');
      return;
    }

    const verifyToken = async () => {
      try {
        await axios.post(`${API_BASE_URL}/api/auth/verify-email?token=${token}`);
        setStatus('success');
      } catch (error) {
        setStatus('error');
        setErrorMessage(
          error.response?.data?.message || 'Failed to verify email. The link might be expired.'
        );
      }
    };

    verifyToken();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-surface-bright border border-line p-10 rounded-xl shadow-lg text-center">
        {status === 'verifying' && (
          <div className="flex flex-col items-center">
            <Loader className="h-16 w-16 text-blue-600 dark:text-indigo-400 animate-spin mb-4" />
            <h2 className="text-2xl font-bold text-on-surface">Verifying your email...</h2>
            <p className="mt-2 text-on-surface-variant">Please wait while we confirm your email address.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center">
            <CheckCircle className="h-16 w-16 text-emerald-500 mb-4" />
            <h2 className="text-2xl font-bold text-on-surface">Email Verified!</h2>
            <p className="mt-2 text-on-surface-variant">
              Your email has been successfully verified. You can now log into your account.
            </p>
            <div className="mt-6">
              <Link
                to="/login"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                Go to Login
              </Link>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center">
            <XCircle className="h-16 w-16 text-rose-500 mb-4" />
            <h2 className="text-2xl font-bold text-on-surface">Verification Failed</h2>
            <p className="mt-2 text-rose-600 dark:text-rose-400">{errorMessage}</p>
            <div className="mt-6">
              <Link
                to="/"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-stone-700 hover:bg-stone-800 dark:bg-indigo-600 dark:hover:bg-indigo-700"
              >
                Return to Home
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
