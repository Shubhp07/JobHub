import React, { useState, useEffect } from "react";
import {
  FileText,
  Bookmark,
  Calendar,
  Briefcase,
  MapPin,
  Clock,
  Check,
  ArrowRight,
  User,
  Sliders,
  Search,
} from "lucide-react";
import { toast } from "react-toastify";
import PageHeader from "../shared/PageHeader";
import StatsCard from "./StatsCard";
import JobDetailsModal from "./JobDetailsModal";
import { useAuth } from "../../context/AuthContext";
import { getAllJobs } from "../../api/jobs";
import {
  applyToJob as apiApplyToJob,
  getMyApplications,
  getSavedJobs,
} from "../../api/applications";

const STATUS_STYLES = {
  APPLIED: {
    label: "Applied",
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
  },
  REVIEW: {
    label: "Under Review",
    cls: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
  INTERVIEW: {
    label: "Interview",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
  OFFER: {
    label: "Offer",
    cls: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
  },
  REJECTED: {
    label: "Not Selected",
    cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
  },
  WITHDRAWN: {
    label: "Withdrawn",
    cls: "bg-surface-variant text-on-surface-variant border-line",
  },
};

const JOB_TYPE_LABELS = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  REMOTE: "Remote",
  FREELANCE: "Freelance",
  INTERNSHIP: "Internship",
};

const formatSalary = (job) => {
  if (job.salaryMin != null && job.salaryMax != null) {
    return `$${Number(job.salaryMin).toLocaleString()} – $${Number(job.salaryMax).toLocaleString()}`;
  }
  if (job.salaryMin != null) {
    return `From $${Number(job.salaryMin).toLocaleString()}`;
  }
  if (job.salaryMax != null) {
    return `Up to $${Number(job.salaryMax).toLocaleString()}`;
  }
  return "Competitive compensation";
};

const getCompanyInitial = (name) => {
  if (!name || typeof name !== "string") return "J";
  return name.trim().charAt(0).toUpperCase() || "J";
};

const DashboardOverview = ({ onNavigate }) => {
  const { user: authUser, updateUser } = useAuth();
  const [user, setUser] = useState({ name: "there" });
  const [loading, setLoading] = useState(true);
  const [recentApplications, setRecentApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  const [statsData, setStatsData] = useState({
    applicationsSent: 0,
    savedJobs: 0,
    interviews: 0,
    openRoles: 0,
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = { "Content-Type": "application/json" };
        if (token) headers.Authorization = `Bearer ${token}`;

        const response = await fetch("/api/users/profile", {
          credentials: "include",
          headers,
        });

        if (response.ok) {
          const userData = await response.json();
          const fullName = `${userData.firstName || ""} ${userData.lastName || ""}`.trim();
          if (fullName) {
            setUser({ name: fullName });
            return;
          }
        }
      } catch (err) {
        console.error("Error fetching user profile:", err);
      }

      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          const name =
            parsed.fullName ||
            `${parsed.firstName || ""} ${parsed.lastName || ""}`.trim();
          if (name) setUser({ name });
        } catch {
          // Ignore malformed localStorage
        }
      }
    };

    const loadOverviewData = async () => {
      setLoading(true);
      try {
        const [appsRes, savedRes, jobsRes] = await Promise.allSettled([
          getMyApplications(),
          getSavedJobs(),
          getAllJobs(0, 6),
        ]);

        const appsList =
          appsRes.status === "fulfilled" ? appsRes.value.content || [] : [];
        const totalApps =
          appsRes.status === "fulfilled"
            ? appsRes.value.totalElements ?? appsList.length
            : 0;

        const interviewsCount = appsList.filter(
          (app) => (app.status || "").toUpperCase() === "INTERVIEW"
        ).length;

        const savedCount =
          savedRes.status === "fulfilled"
            ? savedRes.value.totalElements ??
              (savedRes.value.content || []).length
            : 0;

        const jobsList =
          jobsRes.status === "fulfilled" ? jobsRes.value.content || [] : [];
        const openRolesCount =
          jobsRes.status === "fulfilled"
            ? jobsRes.value.totalElements ?? jobsList.length
            : 0;

        setAppliedJobIds(new Set(appsList.map((a) => a.jobId)));
        setRecentApplications(appsList.slice(0, 4));
        setRecommendedJobs(jobsList.slice(0, 3));
        setStatsData({
          applicationsSent: totalApps,
          savedJobs: savedCount,
          interviews: interviewsCount,
          openRoles: openRolesCount,
        });
      } catch (err) {
        console.error("Failed to load overview metrics:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
    loadOverviewData();
  }, []);

  const handleApply = async (job) => {
    if (appliedJobIds.has(job.id) || applyingJobId === job.id) return;
    if (authUser?.userType === "JOBSEEKER" && authUser?.profileCompleted === false) {
      toast.warning("Please complete your profile before applying to jobs.");
      if (onNavigate) onNavigate("profile");
      return;
    }
    setApplyingJobId(job.id);
    try {
      await apiApplyToJob(job.id);
      setAppliedJobIds((prev) => new Set(prev).add(job.id));
      setStatsData((prev) => ({
        ...prev,
        applicationsSent: prev.applicationsSent + 1,
      }));
      toast.success(`Successfully applied to ${job.title}!`);
    } catch (err) {
      if (err.message?.toLowerCase().includes("complete your profile")) {
        updateUser({ profileCompleted: false });
        toast.warning(err.message);
        if (onNavigate) onNavigate("profile");
      } else if (err.message?.toLowerCase().includes("already applied")) {
        setAppliedJobIds((prev) => new Set(prev).add(job.id));
        toast.info("You have already applied for this job.");
      } else {
        toast.error(err.message || "Failed to apply for job.");
      }
    } finally {
      setApplyingJobId(null);
    }
  };

  const stats = [
    {
      title: "Applications Sent",
      value: statsData.applicationsSent,
      change: "",
      icon: FileText,
      color: "blue",
    },
    {
      title: "Saved Roles",
      value: statsData.savedJobs,
      change: "",
      icon: Bookmark,
      color: "purple",
    },
    {
      title: "Interviews",
      value: statsData.interviews,
      change: "",
      icon: Calendar,
      color: "emerald",
    },
    {
      title: "Open Roles",
      value: statsData.openRoles,
      change: "",
      icon: Briefcase,
      color: "orange",
    },
  ];

  const firstName = user.name.split(" ")[0] || "there";

  return (
    <div className="min-h-full bg-surface flex-1">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Track your active applications, interviews, and curated roles in one calm workspace."
        buttonText="Explore Open Roles"
        buttonIcon={<Search className="w-4 h-4" />}
        onButtonClick={() => onNavigate?.("jobs")}
        showSearch={false}
        showViewToggle={false}
      />

      <div className="p-8 max-w-7xl mx-auto space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {stats.map((stat, idx) => (
            <StatsCard key={idx} {...stat} />
          ))}
        </div>

        {/* Main Content Columns */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
          {/* Recent Applications */}
          <section className="xl:col-span-2 bg-surface-bright rounded-2xl border border-line shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-5 border-b border-line flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-serif font-normal text-on-surface">
                  Recent Applications
                </h2>
                <p className="text-xs text-on-surface-variant font-sans mt-0.5">
                  Latest role submissions and status updates
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate?.("applications")}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors shrink-0"
              >
                View all →
              </button>
            </div>

            <div className="p-5 space-y-3 flex-1">
              {loading ? (
                [1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-surface border border-line animate-pulse flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-surface-variant shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-surface-variant rounded w-3/4" />
                      <div className="h-3 bg-surface-variant/60 rounded w-1/2" />
                    </div>
                  </div>
                ))
              ) : recentApplications.length > 0 ? (
                recentApplications.map((app) => {
                  const statusKey = (app.status || "APPLIED").toUpperCase();
                  const statusMeta = STATUS_STYLES[statusKey] || {
                    label: statusKey,
                    cls: "bg-surface-variant text-on-surface-variant border-line",
                  };
                  return (
                    <div
                      key={app.id}
                      onClick={() => onNavigate?.("applications")}
                      className="flex items-center gap-3.5 p-3.5 rounded-xl bg-surface/70 hover:bg-surface border border-line hover:border-on-surface-variant/40 cursor-pointer transition-all"
                    >
                      {app.companyLogo ? (
                        <img
                          src={app.companyLogo}
                          alt={app.company || "Company"}
                          className="w-10 h-10 rounded-xl object-cover border border-line shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-surface-bright border border-line flex items-center justify-center font-serif text-base text-on-surface shrink-0">
                          {getCompanyInitial(app.company)}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-serif text-base text-on-surface truncate leading-snug">
                          {app.jobTitle || "Untitled Role"}
                        </p>
                        <p className="text-xs text-on-surface-variant truncate">
                          <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                            {app.company || "Company"}
                          </span>
                          {" · "}
                          {app.appliedAt
                            ? new Date(app.appliedAt).toLocaleDateString()
                            : "Recently"}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold border shrink-0 ${statusMeta.cls}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-10 px-4">
                  <div className="w-11 h-11 rounded-2xl bg-surface-variant border border-line flex items-center justify-center mx-auto mb-3">
                    <FileText className="w-5 h-5 text-on-surface-variant" />
                  </div>
                  <p className="font-serif text-lg text-on-surface mb-1">
                    No applications yet
                  </p>
                  <p className="text-xs text-on-surface-variant mb-4">
                    Explore open roles and submit your first application.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate?.("jobs")}
                    className="px-4 py-2 rounded-full bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 dark:hover:bg-indigo-500 text-white text-xs font-semibold transition-colors shadow-sm"
                  >
                    Browse Open Roles
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Recommended Open Roles */}
          <section className="xl:col-span-3 bg-surface-bright rounded-2xl border border-line shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-5 border-b border-line flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-serif font-normal text-on-surface">
                  Recommended Open Roles
                </h2>
                <p className="text-xs text-on-surface-variant font-sans mt-0.5">
                  Verified opportunities currently accepting applications
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate?.("jobs")}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors shrink-0"
              >
                Explore all →
              </button>
            </div>

            <div className="p-5 space-y-3.5 flex-1">
              {loading ? (
                [1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-xl bg-surface border border-line animate-pulse space-y-3"
                  >
                    <div className="h-5 bg-surface-variant rounded w-1/2" />
                    <div className="h-3 bg-surface-variant/60 rounded w-2/3" />
                  </div>
                ))
              ) : recommendedJobs.length > 0 ? (
                recommendedJobs.map((job) => {
                  const isApplied = appliedJobIds.has(job.id);
                  const isApplying = applyingJobId === job.id;

                  return (
                    <div
                      key={job.id}
                      className="p-4 sm:p-5 rounded-2xl border border-line bg-surface-bright hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group/role"
                    >
                      <div className="flex items-start justify-between gap-4 mb-2.5">
                        <div className="flex items-start gap-3 min-w-0">
                          {job.companyLogo ? (
                            <img
                              src={job.companyLogo}
                              alt={job.company || "Company"}
                              className="w-10 h-10 rounded-xl object-cover border border-line shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-surface-variant border border-line flex items-center justify-center font-serif text-base text-on-surface shrink-0">
                              {getCompanyInitial(job.company)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h3
                              onClick={() => setSelectedJob(job)}
                              className="text-base sm:text-lg font-serif font-normal text-on-surface group-hover/role:text-indigo-600 dark:group-hover/role:text-indigo-400 cursor-pointer transition-colors truncate"
                            >
                              {job.title}
                            </h3>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                {job.company || "Company Confidential"}
                              </span>
                              {job.jobType && (
                                <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-surface-variant text-on-surface-variant border border-line">
                                  {JOB_TYPE_LABELS[job.jobType] || job.jobType}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-sm font-serif text-on-surface shrink-0 hidden sm:block">
                          {formatSalary(job)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3 border-t border-line flex-wrap">
                        <div className="flex items-center gap-4 text-xs text-on-surface-variant">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-on-surface-variant" />
                            {job.location || "Flexible"}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-on-surface-variant" />
                            {job.createdAt
                              ? new Date(job.createdAt).toLocaleDateString()
                              : "Recently"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedJob(job)}
                            className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-on-surface bg-surface-bright border border-line hover:bg-surface-variant/70 transition-colors"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApply(job)}
                            disabled={isApplied || isApplying}
                            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm ${
                              isApplied
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 cursor-default shadow-none"
                                : isApplying
                                  ? "bg-stone-700 dark:bg-indigo-700 text-white opacity-75 cursor-wait"
                                  : "bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 dark:hover:bg-indigo-500 text-white"
                            }`}
                          >
                            {isApplied ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Applied
                              </>
                            ) : isApplying ? (
                              "Applying..."
                            ) : (
                              "Apply Now"
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-10 px-4">
                  <p className="font-serif text-lg text-on-surface mb-1">
                    No open roles right now
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    Check back soon for new listings from verified employers.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Quick Actions */}
        <section className="space-y-4">
          <div className="space-y-0.5">
            <h2 className="text-xl font-serif font-normal text-on-surface">
              Quick Actions
            </h2>
            <p className="text-xs text-on-surface-variant font-sans">
              Keep your profile and search preferences sharp
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <button
              type="button"
              onClick={() => onNavigate?.("profile")}
              className="flex items-center justify-between p-5 bg-surface-bright rounded-2xl border border-line shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/80">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-on-surface group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    Update Profile & Resume
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    Keep skills, experience, and CV current
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-on-surface-variant group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.("interviews")}
              className="flex items-center justify-between p-5 bg-surface-bright rounded-2xl border border-line shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-on-surface group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    Upcoming Interviews
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    Review scheduled dates and notes
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-on-surface-variant group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.("settings")}
              className="flex items-center justify-between p-5 bg-surface-bright rounded-2xl border border-line shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-on-surface group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    Search Preferences
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    Manage alerts, privacy, and account
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-on-surface-variant group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          </div>
        </section>
      </div>

      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onApply={handleApply}
          isApplied={appliedJobIds.has(selectedJob.id)}
          isApplying={applyingJobId === selectedJob.id}
        />
      )}
    </div>
  );
};

export default DashboardOverview;
