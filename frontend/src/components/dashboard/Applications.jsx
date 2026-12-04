import React, { useState, useEffect, useMemo } from "react";
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Calendar,
  Eye,
  MapPin,
  Download,
  Briefcase,
  Trash2,
} from "lucide-react";
import { toast } from "react-toastify";
import PageHeader from "../shared/PageHeader";
import StatsCard from "./StatsCard";
import JobDetailsModal from "./JobDetailsModal";
import { API_BASE_URL } from "../../config";
import { getMyApplications } from "../../api/applications";

const STATUS_META = {
  applied: {
    label: "Application Sent",
    chip: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
    icon: FileText,
  },
  review: {
    label: "Under Review",
    chip: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    icon: Clock,
  },
  interview: {
    label: "Interview Scheduled",
    chip: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    icon: Calendar,
  },
  offer: {
    label: "Offer Received",
    chip: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
    icon: CheckCircle,
  },
  rejected: {
    label: "Not Selected",
    chip: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
    icon: XCircle,
  },
  withdrawn: {
    label: "Withdrawn",
    chip: "bg-surface-variant text-on-surface-variant border-line",
    icon: XCircle,
  },
};

const formatSalaryRange = (min, max) => {
  if (min != null && max != null) {
    return `$${Number(min).toLocaleString()} – $${Number(max).toLocaleString()}`;
  }
  if (min != null) return `From $${Number(min).toLocaleString()}`;
  if (max != null) return `Up to $${Number(max).toLocaleString()}`;
  return "Competitive compensation";
};

const getCompanyInitial = (company) => {
  if (!company || typeof company !== "string") return "J";
  return company.trim().charAt(0).toUpperCase() || "J";
};

const Applications = ({ initialFilter = "all", onNavigate }) => {
  const [activeFilter, setActiveFilter] = useState(initialFilter);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    setActiveFilter(initialFilter || "all");
  }, [initialFilter]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getMyApplications();
      const items = Array.isArray(data?.content) ? data.content : [];

      const transformed = items.map((app) => ({
        id: app.id,
        jobId: app.jobId,
        title: app.jobTitle || "Untitled Role",
        company: app.company || "Company Confidential",
        appliedDate: app.appliedAt,
        status: (app.status || "APPLIED").toLowerCase(),
        logo: app.companyLogo || "",
        salaryMin: app.salaryMin,
        salaryMax: app.salaryMax,
        salary: formatSalaryRange(app.salaryMin, app.salaryMax),
        location: app.jobLocation || "Location flexible",
        interviewDate: app.interviewDate,
        notes: app.notes || "",
        coverLetter: app.coverLetter || "",
      }));

      setApplications(transformed);
    } catch (err) {
      console.error("Error fetching applications:", err);
      setError(err.message || "Unable to load your applications right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleViewRole = async (application) => {
    if (!application.jobId) return;
    try {
      const token = localStorage.getItem("token");
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/api/jobs/${application.jobId}`, {
        credentials: "include",
        headers,
      });

      if (res.ok) {
        const jobData = await res.json();
        setSelectedJob(jobData);
        return;
      }
    } catch (err) {
      console.error("Failed to fetch full job details:", err);
    }

    // Fallback with summary from application
    setSelectedJob({
      id: application.jobId,
      title: application.title,
      company: application.company,
      location: application.location,
      salaryMin: application.salaryMin,
      salaryMax: application.salaryMax,
      description: application.notes || "Full job description unavailable.",
    });
  };

  const handleWithdraw = async (application) => {
    if (
      !window.confirm(
        `Withdraw your application for "${application.title}" at ${application.company}?`
      )
    ) {
      return;
    }

    setWithdrawingId(application.id);
    try {
      const token = localStorage.getItem("token");
      const headers = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(
        `${API_BASE_URL}/api/applications/${application.id}`,
        {
          method: "DELETE",
          credentials: "include",
          headers,
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to withdraw application");
      }

      setApplications((prev) =>
        prev.filter((item) => item.id !== application.id)
      );
      toast.success("Application withdrawn.");
    } catch (err) {
      console.error("Withdraw error:", err);
      toast.error(err.message || "Could not withdraw application.");
    } finally {
      setWithdrawingId(null);
    }
  };

  const handleExportCsv = () => {
    if (applications.length === 0) {
      toast.info("No applications to export.");
      return;
    }
    const headers = ["Role", "Company", "Location", "Compensation", "Status", "Applied Date"];
    const rows = applications.map((app) => [
      `"${(app.title || "").replace(/"/g, '""')}"`,
      `"${(app.company || "").replace(/"/g, '""')}"`,
      `"${(app.location || "").replace(/"/g, '""')}"`,
      `"${(app.salary || "").replace(/"/g, '""')}"`,
      `"${(STATUS_META[app.status]?.label || app.status).replace(/"/g, '""')}"`,
      `"${app.appliedDate ? new Date(app.appliedDate).toLocaleDateString() : ""}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "jobhub-applications.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const filters = useMemo(
    () => [
      { id: "all", label: "All", count: applications.length },
      {
        id: "applied",
        label: "Applied",
        count: applications.filter((a) => a.status === "applied").length,
      },
      {
        id: "review",
        label: "Review",
        count: applications.filter((a) => a.status === "review").length,
      },
      {
        id: "interview",
        label: "Interview",
        count: applications.filter((a) => a.status === "interview").length,
      },
      {
        id: "offer",
        label: "Offers",
        count: applications.filter((a) => a.status === "offer").length,
      },
      {
        id: "rejected",
        label: "Not Selected",
        count: applications.filter((a) => a.status === "rejected").length,
      },
    ],
    [applications]
  );

  const filteredApplications = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus =
        activeFilter === "all" || app.status === activeFilter;
      const matchesQuery =
        !query ||
        app.title.toLowerCase().includes(query) ||
        app.company.toLowerCase().includes(query) ||
        app.location.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [applications, activeFilter, searchTerm]);

  const stats = [
    {
      title: "Total Applications",
      value: applications.length,
      icon: FileText,
      color: "blue",
    },
    {
      title: "Under Review",
      value: applications.filter((a) => a.status === "review").length,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Interviews",
      value: applications.filter((a) => a.status === "interview").length,
      icon: Calendar,
      color: "emerald",
    },
    {
      title: "Offers",
      value: applications.filter((a) => a.status === "offer").length,
      icon: CheckCircle,
      color: "purple",
    },
  ];

  const isInterviewTab = initialFilter === "interview";

  return (
    <div className="min-h-full bg-surface flex-1">
      <PageHeader
        title={isInterviewTab ? "Interview Schedule" : "My Applications"}
        subtitle={
          isInterviewTab
            ? "Stay prepared for upcoming conversations and employer feedback."
            : "Track your job application progress, interview stages, and offers."
        }
        buttonText="Export CSV"
        buttonIcon={<Download className="w-4 h-4" />}
        onButtonClick={handleExportCsv}
        showSearch={true}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search roles, companies, or locations..."
        showViewToggle={true}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      >
        <div className="flex flex-wrap items-center border border-line rounded-full bg-surface-variant p-0.5 gap-0.5">
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setActiveFilter(filter.id)}
              className={`py-1.5 px-3 rounded-full text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
                activeFilter === filter.id
                  ? "bg-surface-bright text-on-surface shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span>{filter.label}</span>
              <span className="font-mono text-[10px] px-1.5 rounded-full bg-surface-variant text-on-surface-variant">
                {filter.count}
              </span>
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="p-8 max-w-7xl mx-auto space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {stats.map((stat, idx) => (
            <StatsCard key={idx} {...stat} />
          ))}
        </div>

        {/* Count line */}
        {!loading && !error && (
          <div className="flex items-center justify-between">
            <p className="text-xs font-mono text-on-surface-variant">
              Showing{" "}
              <span className="font-semibold text-on-surface">
                {filteredApplications.length}
              </span>{" "}
              of {applications.length} applications
            </p>
            {(activeFilter !== "all" || searchTerm.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setActiveFilter("all");
                  setSearchTerm("");
                }}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors"
              >
                Reset filters
              </button>
            )}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm animate-pulse space-y-3"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-surface-variant" />
                  <div className="space-y-2 flex-1 max-w-sm">
                    <div className="h-5 bg-surface-variant rounded w-3/4" />
                    <div className="h-3 bg-surface-variant/70 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-3 bg-surface-variant/70 rounded w-2/3" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-surface-bright rounded-2xl border border-line p-10 text-center shadow-sm">
            <p className="font-serif text-xl text-on-surface mb-1">
              Could not load applications
            </p>
            <p className="text-xs text-on-surface-variant mb-5">{error}</p>
            <button
              type="button"
              onClick={fetchApplications}
              className="px-5 py-2 rounded-full bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-sm"
            >
              Try again
            </button>
          </div>
        )}

        {/* Applications List / Grid */}
        {!loading && !error && filteredApplications.length > 0 && (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 gap-5"
                : "space-y-4"
            }
          >
            {filteredApplications.map((application) => {
              const meta = STATUS_META[application.status] || {
                label: application.status,
                chip: "bg-surface-variant text-on-surface-variant border-line",
                icon: FileText,
              };
              const StatusIcon = meta.icon;

              return (
                <article
                  key={application.id}
                  className="bg-surface-bright rounded-2xl border border-line p-5 sm:p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 relative group/card overflow-hidden flex flex-col justify-between"
                >
                  <div className="h-[2px] w-full bg-gradient-to-r from-line via-indigo-400 to-line absolute top-0 left-0 opacity-70 group-hover/card:opacity-100 transition-opacity" />

                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        {application.logo ? (
                          <img
                            src={application.logo}
                            alt={application.company}
                            className="w-11 h-11 rounded-xl object-cover border border-line shrink-0 bg-surface"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-surface-variant border border-line flex items-center justify-center font-serif text-lg text-on-surface shrink-0">
                            {getCompanyInitial(application.company)}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <h3
                            onClick={() => handleViewRole(application)}
                            className="text-lg sm:text-xl font-serif font-normal text-on-surface group-hover/card:text-indigo-600 dark:group-hover/card:text-indigo-400 cursor-pointer transition-colors leading-snug"
                          >
                            {application.title}
                          </h3>
                          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                            {application.company}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold border shrink-0 ${meta.chip}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {meta.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-on-surface-variant font-sans mb-3">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-on-surface-variant" />
                        {application.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-on-surface-variant" />
                        Applied{" "}
                        {application.appliedDate
                          ? new Date(application.appliedDate).toLocaleDateString()
                          : "Recently"}
                      </span>
                    </div>

                    {application.interviewDate && (
                      <div className="bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl px-4 py-3 mb-3 flex items-center gap-2.5">
                        <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                          Interview scheduled for{" "}
                          {new Date(application.interviewDate).toLocaleString(
                            undefined,
                            {
                              dateStyle: "medium",
                              timeStyle: "short",
                            }
                          )}
                        </span>
                      </div>
                    )}

                    {application.notes && (
                      <p className="text-xs text-on-surface-variant bg-surface border border-line rounded-xl px-3.5 py-2.5 mb-3">
                        {application.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-2 border-t border-line flex-wrap gap-3">
                    <div className="text-base font-serif font-normal text-on-surface">
                      {application.salary}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleViewRole(application)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-on-surface bg-surface-bright border border-line hover:bg-surface-variant rounded-full transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-on-surface-variant" />
                        View Role
                      </button>

                      {application.status === "applied" && (
                        <button
                          type="button"
                          onClick={() => handleWithdraw(application)}
                          disabled={withdrawingId === application.id}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-surface-bright border border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-full transition-colors disabled:opacity-60"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {withdrawingId === application.id
                            ? "Withdrawing..."
                            : "Withdraw"}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredApplications.length === 0 && (
          <div className="text-center py-14 bg-surface-bright rounded-2xl border border-line p-8 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-surface-variant border border-line flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-5 h-5 text-on-surface-variant" />
            </div>
            <h3 className="text-xl font-serif font-normal text-on-surface mb-1.5">
              {applications.length === 0
                ? "No applications submitted yet"
                : "No matching applications"}
            </h3>
            <p className="text-xs text-on-surface-variant font-sans max-w-md mx-auto mb-5">
              {applications.length === 0
                ? "Browse open roles and apply directly to track your progress here."
                : "Try selecting a different application stage or clearing your search."}
            </p>
            {applications.length === 0 && onNavigate ? (
              <button
                type="button"
                onClick={() => onNavigate("jobs")}
                className="px-5 py-2 rounded-full bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-sm"
              >
                Explore Open Roles
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActiveFilter("all");
                  setSearchTerm("");
                }}
                className="px-5 py-2 rounded-full bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-sm"
              >
                Show all applications
              </button>
            )}
          </div>
        )}
      </div>

      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          isApplied={true}
        />
      )}
    </div>
  );
};

export default Applications;
