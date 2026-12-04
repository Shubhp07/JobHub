// src/App.jsx

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { JobProvider } from './context/JobContext';
import { AuthProvider } from './context/AuthContext';

// --- Import Pages and Layouts ---
import LandingPage from './pages/LandingPage.jsx';
import SignIn from './pages/SignIn.jsx'; // Make sure this component exists
import Login from './pages/Login.jsx';
import OAuthSuccess from './pages/OAuthSuccess.jsx';
import VerifyEmail from './pages/VerifyEmail.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';

// --- Import the Guard Components ---
import RequireAuth from './components/auth/RequireAuth';
import RequireRole from './components/auth/RequireRole';

const App = () => {
  return (
    <JobProvider>
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-surface text-on-surface font-sans">
          <Routes>
            {/* --- Public Routes --- */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            
            {/* ✅ THE FIX: Added the missing route for /signin */}
            <Route path="/signin" element={<SignIn />} /> 
            
            <Route path="/login/oauth-success" element={<OAuthSuccess />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            {/* --- Protected Routes (Role-Based) --- */}
            <Route
              path="/dashboard/admin/*"
              element={
                <RequireRole allowedRoles={['ADMIN']}>
                  <DashboardLayout />
                </RequireRole>
              }
            />
            <Route
              path="/dashboard/employer/*"
              element={
                <RequireRole allowedRoles={['EMPLOYER', 'ADMIN']}>
                  <DashboardLayout />
                </RequireRole>
              }
            />
            <Route
              path="/dashboard/jobseeker/*"
              element={
                <RequireRole allowedRoles={['JOBSEEKER']}>
                  <DashboardLayout />
                </RequireRole>
              }
            />
          </Routes>
          <ToastContainer position="bottom-right" />
        </div>
      </Router>
    </AuthProvider>
    </JobProvider>
  );
};

export default App;
