import React, { useState, useEffect } from "react";
import StatsCard from "./StatsCard";
import JobCard from "./JobCard";
import ApplicationCard from "./ApplicationCard";
import PageHeader from "../shared/PageHeader";
import RecentActivity from "./RecentActivity";
import JobForm from "./JobForm";
// CORRECT: This is a default import
import PostedJobs from "./PostedJobs";
import Messages from "./Messages";
import Settings from "./Settings";


import {
  Briefcase,
  Users,
  Calendar,
  TrendingUp,
  Plus,
  Filter,
} from "lucide-react";

import { getMyJobs, createJob } from "../../api/jobs";
import { getEmployerApplications } from "../../api/applications";

const Dashboard = ({ activeTab, onNavigate }) => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activities, setActivities] = useState([]);
  const [isJobFormOpen, setIsJobFormOpen] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [statsData, setStatsData] = useState({
    activeJobs: 0,
    totalApplications: 0,
    interviewsScheduled: 0,
    hireRate: "0%"
  });

  useEffect(() => {
    fetchJobsForPage(currentPage);
  }, [currentPage]);

  useEffect(() => {
    if (activeTab === "dashboard") {
      fetchJobsForPage(currentPage);
      fetchEmployerStats();
    }
  }, [currentPage, activeTab]);

  const fetchJobsForPage = async (page) => {
    try {
      const result = await getMyJobs(page, 5);
      setJobs(result.content);
      setTotalPages(result.totalPages);
    } catch (error) {
      console.error(`Failed to load jobs for page ${page}:`, error.message);
    }
  };

  const fetchEmployerStats = async () => {
    try {
      // For total jobs, we'll fetch a large page just to get total active
      // Since getMyJobs is paginated, we can use totalElements
      const jobsRes = await getMyJobs(0, 100);
      const activeJobsCount = jobsRes.content?.filter(j => (j.status || "").toUpperCase() === "ACTIVE").length || 0;

      // Fetch all applications for stats
      const appsRes = await getEmployerApplications();
      const totalAppsCount = appsRes.totalElements || appsRes.content?.length || 0;
      const appsList = appsRes.content || (Array.isArray(appsRes) ? appsRes : []);

      const formattedApps = appsList.slice(0, 5).map((app, index) => ({
        id: app.id || app.applicationId || app.userId || String(index),
        candidateName: app.userName || app.candidateName || app.applicantName || app.user?.name || "Unknown Candidate",
        candidateEmail: app.userEmail || app.candidateEmail || app.applicantEmail || app.user?.email || "",
        position: app.jobTitle || app.job?.title || "Unknown Position",
        appliedDate: app.appliedAt || app.createdAt ? new Date(app.appliedAt || app.createdAt).toLocaleDateString() : "Recently",
        rating: app.rating || 0,
        status: app.status?.toLowerCase() || "new",
        location: app.location || app.job?.location || "Remote",
        experience: app.experience || "Not specified",
        avatar: app.avatar || null
      }));
      setApplications(formattedApps);

      const dynamicActivities = appsList.slice(0, 4).map((app, index) => {
        const candidateName = app.userName || app.candidateName || app.applicantName || app.user?.name || "A candidate";
        const position = app.jobTitle || app.job?.title || "a position";
        return {
          id: String(app.id || index),
          type: "application",
          title: "New application received",
          description: `${candidateName} applied for ${position}`,
          time: app.appliedAt || app.createdAt ? new Date(app.appliedAt || app.createdAt).toLocaleDateString() : "Recently",
        };
      });
      setActivities(dynamicActivities);

      // Fetch interviews scheduled
      const interviewsRes = await getEmployerApplications("INTERVIEW");
      const interviewsCount = interviewsRes.totalElements || interviewsRes.content?.length || 0;

      // Calculate approximate hire rate based on "OFFER" status, or mock it if no offers yet
      const offersRes = await getEmployerApplications("OFFER");
      const offersCount = offersRes.totalElements || offersRes.content?.length || 0;
      const calculatedRate = totalAppsCount > 0 ? Math.round((offersCount / totalAppsCount) * 100) : 0;

      setStatsData({
        activeJobs: activeJobsCount,
        totalApplications: totalAppsCount,
        interviewsScheduled: interviewsCount,
        hireRate: `${calculatedRate}%`
      });

    } catch (err) {
      console.error("Failed to fetch employer stats", err);
    }
  };

  // Stats Data
  const stats = [
    {
      title: "Active Jobs",
      value: statsData.activeJobs,
      change: "",
      changeType: "increase",
      icon: Briefcase,
      color: "blue",
    },
    {
      title: "Total Applications",
      value: statsData.totalApplications,
      change: "",
      changeType: "increase",
      icon: Users,
      color: "emerald",
    },
    {
      title: "Interviews Scheduled",
      value: statsData.interviewsScheduled,
      change: "",
      changeType: "increase",
      icon: Calendar,
      color: "orange",
    },
    {
      title: "Hire Rate",
      value: statsData.hireRate,
      change: "",
      changeType: "increase",
      icon: TrendingUp,
      color: "purple",
    },
  ];


  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleJobSubmit = (createdJob) => {
    setIsJobFormOpen(false);

    // If we are already on page 0, the useEffect won't run.
    // So, we MUST fetch the data manually to see the new job.
    if (currentPage === 0) {
      fetchJobsForPage(0);
    } else {
      // If we are on a different page, this will trigger the useEffect.
      setCurrentPage(0);
    }
  };

  const handleJobEdit = (jobId) => {
    console.log("Edit job:", jobId);
  };

  const handleJobDelete = (jobId) => {
    setJobs((prev) => prev.filter((job) => job.id !== jobId));
  };

  const handleJobView = (jobId) => {
    console.log("View job:", jobId);
  };

  const handleApplicationStatusChange = (applicationId, status) => {
    console.log("Change application status:", applicationId, status);
  };

  if (activeTab === "dashboard") {
    return (
      <>
        <div className="min-h-full">
          {/* Header with Post Job Button */}
          <PageHeader 
            title="Dashboard Overview"
            subtitle="Manage your job postings and track candidate applications"
            buttonText="Post New Job"
            onButtonClick={() => setIsJobFormOpen(true)}
            showSearch={false}
            showViewToggle={false}
          />

          <div className="p-8 space-y-8 max-w-7xl mx-auto">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
              {stats.map((stat, index) => (
                <StatsCard key={index} {...stat} />
              ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* Jobs Column */}
              <div className="xl:col-span-2 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h2 className="text-xl sm:text-2xl font-serif font-normal text-on-surface tracking-tight">
                      Recent Jobs
                    </h2>
                    <p className="text-xs text-on-surface-variant font-sans">
                      Your latest active and posted listings
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate?.("jobs")}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors"
                  >
                    View all jobs →
                  </button>
                </div>

                <div className="space-y-4">
                  {jobs.length > 0 ? (
                    jobs.map((job) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        onEdit={handleJobEdit}
                        onDelete={handleJobDelete}
                        onView={handleJobView}
                      />
                    ))
                  ) : (
                    <div className="bg-surface-bright rounded-2xl border border-line p-8 text-center text-on-surface-variant shadow-sm">
                      <p className="font-serif text-lg text-on-surface mb-1">No jobs posted yet</p>
                      <p className="text-xs text-on-surface-variant mb-4">Post your first role to start receiving qualified candidates.</p>
                      <button
                        onClick={() => setIsJobFormOpen(true)}
                        className="px-4 py-2 rounded-full bg-stone-900 dark:bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 dark:hover:bg-indigo-500 transition-colors shadow-sm"
                      >
                        + Post a role
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Activity Column */}
              <div>
                <RecentActivity activities={activities} />
              </div>
            </div>

            {/* Recent Applications */}
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h2 className="text-xl sm:text-2xl font-serif font-normal text-on-surface tracking-tight">
                    Recent Applications
                  </h2>
                  <p className="text-xs text-on-surface-variant font-sans">
                    Review and update applicant interview stages
                  </p>
                </div>
                <button className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors">
                  View all applications →
                </button>
              </div>

              <div className="space-y-4">
                {applications.length > 0 ? (
                  applications.map((application) => (
                    <ApplicationCard
                      key={application.id}
                      application={application}
                      onStatusChange={handleApplicationStatusChange}
                    />
                  ))
                ) : (
                  <div className="bg-surface-bright rounded-2xl border border-line p-8 text-center text-on-surface-variant shadow-sm">
                    <p className="font-serif text-lg text-on-surface mb-1">No applications yet</p>
                    <p className="text-xs text-on-surface-variant">Applications from candidates will appear here as they apply.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Job Form Modal */}
        <JobForm
          isOpen={isJobFormOpen}
          onClose={() => setIsJobFormOpen(false)}
          onJobCreated={handleJobSubmit}
        />
      </>
    );
  }

  if (activeTab === "jobs") {
    return <PostedJobs />;
  }

  if (activeTab === "messages") {
    return <Messages />;
  }

  if (activeTab === "settings") {
    return <Settings />;
  }

  // Placeholder for other tabs
  return (
    <div className="min-h-full bg-surface flex-1">
      <PageHeader
        title={
          activeTab
            ? activeTab.charAt(0).toUpperCase() + activeTab.slice(1)
            : "Dashboard"
        }
        subtitle="Manage your hiring workflow and workspace insights."
        showSearch={false}
        showViewToggle={false}
      />
      <div className="p-8 max-w-4xl mx-auto">
        <div className="bg-surface-bright rounded-2xl border border-line p-12 text-center shadow-sm">
          <h2 className="text-2xl font-serif font-normal text-on-surface mb-2">
            {activeTab
              ? activeTab.charAt(0).toUpperCase() + activeTab.slice(1)
              : "Dashboard"}
          </h2>
          <p className="text-sm text-on-surface-variant font-sans">
            This section is currently under development.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
