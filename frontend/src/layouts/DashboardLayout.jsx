import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import EmployerDashboard from "../components/dashboard/EmployerDashboard";
import JobSeekerDashboard from "../components/dashboard/DashboardOverview";
import AdminDashboard from "../components/admin/AdminDashboard";
import Sidebar from "../components/dashboard/Sidebar";
import JobForm from "../components/dashboard/JobForm";

import Profile from '../components/dashboard/Profile';
import Applications from '../components/dashboard/Applications';
import Messages from '../components/dashboard/Messages';
import Settings from '../components/dashboard/Settings';
import JobsPage from "../components/dashboard/JobsPage";
import { useJobContext } from '../context/JobContext';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = () => {
  const { postJob } = useJobContext();
  const { user } = useAuth();
  const location = useLocation();
  const userRole = (user?.userType || "").trim().toUpperCase();
  const isAdmin = location.pathname.includes("/dashboard/admin") || userRole === "ADMIN";
  const isEmployer = !isAdmin && location.pathname.includes("/dashboard/employer");
  const isJobSeeker = !isAdmin && !isEmployer;
  const needsProfileCompletion = isJobSeeker && user?.profileCompleted === false;

  const [activeTab, setActiveTab] = useState(() =>
    needsProfileCompletion ? "profile" : "dashboard"
  );
  const [isJobFormOpen, setIsJobFormOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (needsProfileCompletion) {
      setActiveTab("profile");
    }
  }, [needsProfileCompletion]);

  const handlePostJob = () => setIsJobFormOpen(true);

  const handleJobSubmit = (jobData) => {
    postJob(jobData)
    console.log("New job submitted:", jobData);
    setIsJobFormOpen(false);
    ; // save job to global state
  };

  const renderDashboard = () => {
    if (isAdmin) {
      return <AdminDashboard activeTab={activeTab} onNavigate={setActiveTab} />;
    }

    if (isEmployer) {
      return <EmployerDashboard activeTab={activeTab} onNavigate={setActiveTab} />;
    }

    switch (activeTab) {
      case "dashboard":
        return <JobSeekerDashboard onNavigate={setActiveTab} />;
      case "profile":
        return <Profile onNavigate={setActiveTab} />;
      case "jobs":
        return <JobsPage onNavigate={setActiveTab} />;
      case "applications":
        return <Applications onNavigate={setActiveTab} />;
      case "interviews":
        return <Applications initialFilter="interview" onNavigate={setActiveTab} />;
      case "messages":
        return <Messages />;
      case "settings":
        return <Settings />;
      default:
        return <JobSeekerDashboard onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen bg-surface text-on-surface font-sans antialiased selection:bg-indigo-100 dark:selection:bg-indigo-900 overflow-hidden">
      <Sidebar
        isAdmin={isAdmin}
        isEmployer={isEmployer}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onPostJob={handlePostJob}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      <div className="flex flex-col flex-1 overflow-hidden relative">
        {needsProfileCompletion && activeTab !== "profile" && (
          <div className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800 px-4 py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
            <span>
              Complete your profile (contact info, title, bio, and skills) to unlock job applications.
            </span>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className="shrink-0 px-3 py-1.5 rounded-full font-semibold bg-amber-600 hover:bg-amber-700 text-white transition-colors"
            >
              Complete Profile
            </button>
          </div>
        )}
        <main className="flex-1 overflow-y-auto">
          {renderDashboard()}
        </main>
      </div>
      {isEmployer && (
        <JobForm
          isOpen={isJobFormOpen}
          onClose={() => setIsJobFormOpen(false)}
          onSubmit={handleJobSubmit}
        />
      )}
    </div>
  );
};

export default DashboardLayout;
