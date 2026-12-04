import React, { useState } from "react";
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
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isJobFormOpen, setIsJobFormOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const userRole = (user?.userType || "").trim().toUpperCase();
  const isAdmin = location.pathname.includes("/dashboard/admin") || userRole === "ADMIN";
  const isEmployer = !isAdmin && location.pathname.includes("/dashboard/employer");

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
        return <Profile />;
      case "jobs":
        return <JobsPage />;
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
