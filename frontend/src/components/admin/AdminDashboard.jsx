import React, { useState, useEffect } from "react";
import { Briefcase, Users, CheckCircle2, FileText, ArrowRight } from "lucide-react";
import { getAdminStats, getAdminJobs, getAdminUsers } from "../../api/admin";
import PageHeader from "../shared/PageHeader";
import StatsCard from "../dashboard/StatsCard";
import Settings from "../dashboard/Settings";
import AdminJobsManagement from "./AdminJobsManagement";
import AdminUsersManagement from "./AdminUsersManagement";

const AdminDashboard = ({ activeTab, onNavigate }) => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTab === "dashboard") {
      loadOverview();
    }
  }, [activeTab]);

  const loadOverview = async () => {
    try {
      setLoading(true);
      const [statsRes, jobsRes, usersRes] = await Promise.all([
        getAdminStats(),
        getAdminJobs({ page: 0, size: 5 }),
        getAdminUsers({ page: 0, size: 5 }),
      ]);
      setStats({
        totalUsers: statsRes.totalUsers ?? 0,
        totalJobs: statsRes.totalJobs ?? 0,
        activeJobs: statsRes.activeJobs ?? 0,
        totalApplications: statsRes.totalApplications ?? 0,
      });
      setRecentJobs(jobsRes.content || []);
      setRecentUsers(usersRes.content || []);
    } catch (err) {
      console.error("Failed to load admin overview:", err);
    } finally {
      setLoading(false);
    }
  };

  if (activeTab === "jobs") {
    return <AdminJobsManagement />;
  }

  if (activeTab === "users") {
    return <AdminUsersManagement />;
  }

  if (activeTab === "settings") {
    return <Settings />;
  }

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      change: "",
      changeType: "increase",
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Jobs",
      value: stats.totalJobs,
      change: "",
      changeType: "increase",
      icon: Briefcase,
      color: "purple",
    },
    {
      title: "Active Jobs",
      value: stats.activeJobs,
      change: "",
      changeType: "increase",
      icon: CheckCircle2,
      color: "emerald",
    },
    {
      title: "Applications",
      value: stats.totalApplications,
      change: "",
      changeType: "increase",
      icon: FileText,
      color: "orange",
    },
  ];

  return (
    <div className="min-h-full bg-surface flex-1">
      <PageHeader
        title="Admin Console"
        subtitle="Manage all users, job listings, and system-wide activity."
        showSearch={false}
        showViewToggle={false}
      />

      <div className="p-8 space-y-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {statCards.map((card, idx) => (
            <StatsCard key={idx} {...card} />
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Recent Jobs Preview */}
          <div className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-serif font-normal text-on-surface">
                  Recent Jobs
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Latest postings across all employers
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate?.("jobs")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300"
              >
                Manage all jobs <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {loading ? (
              <p className="text-xs text-on-surface-variant">Loading recent jobs...</p>
            ) : recentJobs.length === 0 ? (
              <p className="text-xs text-on-surface-variant">No jobs in the system yet.</p>
            ) : (
              <div className="divide-y divide-line">
                {recentJobs.map((job) => (
                  <div
                    key={job.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-on-surface truncate">
                        {job.title}
                      </p>
                      <p className="text-xs text-on-surface-variant truncate">
                        {job.company || "No company"} • {job.employerName || "Employer"}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-surface-variant text-on-surface-variant shrink-0">
                      {job.status || "ACTIVE"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Users Preview */}
          <div className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-serif font-normal text-on-surface">
                  Recent Users
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Newest registered accounts
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate?.("users")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300"
              >
                Manage all users <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {loading ? (
              <p className="text-xs text-on-surface-variant">Loading recent users...</p>
            ) : recentUsers.length === 0 ? (
              <p className="text-xs text-on-surface-variant">No users found.</p>
            ) : (
              <div className="divide-y divide-line">
                {recentUsers.map((user) => (
                  <div
                    key={user.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-on-surface truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-xs text-on-surface-variant truncate">
                        {user.email}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-surface-variant text-on-surface-variant shrink-0 uppercase">
                      {user.userType}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
