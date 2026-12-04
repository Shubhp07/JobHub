// src/components/employer-dashboard/PostedJobs.jsx
import React, { useState, useEffect } from "react";
import {
  Search,
  Users,
  Eye,
  Edit,
  Power,
  PowerOff,
  MapPin,
  DollarSign,
  LayoutGrid,
  List,
} from "lucide-react";
import { getMyJobs } from "../../api/jobs";
import ApplicantsModal from "./ApplicantsModal";
import JobEditModal from "./JobEditModal";
import PageHeader from "../shared/PageHeader";
import { HoverEffect } from "../ui/card-hover-effect";
import { API_BASE_URL } from '../../config';

const updateJobStatus = async (jobId, status) => {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const response = await fetch(
    `${API_BASE_URL}/api/jobs/${jobId}/status?status=${status}`,
    {
      method: "PUT",
      credentials: "include",
      headers,
    },
  );
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.message || "Failed to update job status");
  }
  return response.json();
};

const PostedJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewingApplicantsFor, setViewingApplicantsFor] = useState(null);
  const [editingJob, setEditingJob] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [viewMode, setViewMode] = useState("list");

  useEffect(() => {
    loadPostedJobs();
  }, []);

  async function loadPostedJobs() {
    try {
      setLoading(true);
      const data = await getMyJobs();
      setJobs(data.content || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Filter jobs by search term (by title)
  const filteredJobs = jobs.filter(
    (job) =>
      job &&
      typeof job.title === "string" &&
      job.title.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Get status color and handle INACTIVE status
  const getStatusChipClass = (status) => {
    switch ((status || "").toUpperCase()) {
      case "ACTIVE":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800";
      case "INACTIVE":
        return "bg-surface-variant text-on-surface-variant border border-line";
      case "PAUSED":
        return "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800";
      case "CLOSED":
        return "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800";
      default:
        return "bg-surface-variant text-on-surface-variant border border-line";
    }
  };

  const handleEditJob = (jobId) => {
    const jobToEdit = jobs.find((job) => job.id === jobId);
    setEditingJob(jobToEdit);
  };

  const handleToggleJobStatus = async (job) => {
    const currentStatus = (job.status || "ACTIVE").toUpperCase();
    const newStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const actionText = newStatus.toLowerCase();

    if (
      !window.confirm(
        `Are you sure you want to set "${job.title}" as ${actionText}?`,
      )
    ) {
      return;
    }

    try {
      setUpdatingStatus(job.id);

      // Call API to update job status (replace with real API call)
      await updateJobStatus(job.id, newStatus);

      // Update local state
      setJobs((prevJobs) =>
        prevJobs.map((j) =>
          j.id === job.id ? { ...j, status: newStatus } : j,
        ),
      );

      alert(`Job "${job.title}" has been set to ${actionText}.`);
    } catch (error) {
      console.error("Failed to update job status:", error);
      alert("Failed to update job status. Please try again.");
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleViewApplicants = (job) => {
    setViewingApplicantsFor(job);
  };

  if (loading)
    return <div className="p-8 text-center text-on-surface-variant">Loading your job postings...</div>;
  if (error)
    return <div className="p-8 text-center text-rose-600 dark:text-rose-400">Error: {error}</div>;

  return (
    <>
      <div className="min-h-full bg-surface flex-1">
        {/* Header Section */}
        <PageHeader 
          title="My Job Postings"
          subtitle="Manage, edit, and view applicants for your active listings."
          buttonText="Post New Job"
          onButtonClick={() => { /* Handled by layout or parent */ }}
          showSearch={true}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search your jobs..."
          showViewToggle={true}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Job List */}
        <div className="p-8 max-w-7xl mx-auto">
          {filteredJobs.length > 0 ? (
            <HoverEffect items={filteredJobs} className="grid-cols-1 md:grid-cols-1 lg:grid-cols-1">
              {(job) => {
                const isInactive =
                  (job.status || "").toUpperCase() === "INACTIVE";

                return (
                  <div
                    className={`bg-surface-bright rounded-2xl border border-line p-6 h-full shadow-sm hover:shadow-md transition-all ${
                      isInactive ? "opacity-75" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0 pr-4">
                        <h2 className="text-xl font-serif font-normal text-on-surface mb-2 truncate">
                          {job.title}
                        </h2>
                        <div className="mb-2">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold ${getStatusChipClass(
                              job.status,
                            )}`}
                          >
                            {job.status || "ACTIVE"}
                          </span>
                        </div>
                      </div>
                      {isInactive && (
                        <div className="px-3 py-1 bg-surface-variant border border-line rounded-full shrink-0">
                          <span className="text-xs text-on-surface-variant font-sans">
                            Hidden from candidates
                          </span>
                        </div>
                      )}
                    </div>

                    {job.company && (
                      <div className="mb-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {job.company}
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-xs text-on-surface-variant font-sans mb-3 flex-wrap">
                      {job.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-on-surface-variant" />
                          <span>{job.location}</span>
                        </div>
                      )}
                      {(job.salaryMin || job.salaryMax) && (
                        <div className="flex items-center gap-1 font-serif text-on-surface text-sm">
                          <span>${job.salaryMin?.toLocaleString()} – ${job.salaryMax?.toLocaleString()}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 mt-2 border-t border-line flex-wrap gap-3">
                      <div className="flex items-center gap-1.5 text-xs font-mono font-medium text-on-surface-variant bg-surface px-2.5 py-1 rounded-full border border-line">
                        <Users className="w-3.5 h-3.5 text-on-surface-variant" />
                        <span>
                          {job.applicationCount != null
                            ? job.applicationCount
                            : 0}{" "}
                          Applicants
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewApplicants(job)}
                          className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 rounded-full transition-colors shadow-sm z-30 relative"
                        >
                          <Eye className="w-3.5 h-3.5" /> View Applicants
                        </button>
                        <button
                          onClick={() => handleEditJob(job.id)}
                          className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-on-surface bg-surface-bright border border-line hover:bg-surface-variant rounded-full transition-colors z-30 relative"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleToggleJobStatus(job)}
                          disabled={updatingStatus === job.id}
                          className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full transition-colors z-30 relative ${
                            (job.status || "ACTIVE").toUpperCase() === "ACTIVE"
                              ? "text-on-surface-variant bg-surface-variant hover:bg-surface border border-line"
                              : "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800"
                          } ${updatingStatus === job.id ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                          {updatingStatus === job.id ? (
                            <>
                              <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                              Updating...
                            </>
                          ) : (job.status || "ACTIVE").toUpperCase() ===
                            "ACTIVE" ? (
                            <>
                              <PowerOff className="w-3.5 h-3.5" /> Deactivate
                            </>
                          ) : (
                            <>
                              <Power className="w-3.5 h-3.5" /> Activate
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }}
            </HoverEffect>
          ) : (
            <div className="text-center py-16 bg-surface-bright rounded-2xl border border-line p-8 shadow-sm">
              <h3 className="text-xl font-serif font-normal text-on-surface mb-2">
                No jobs posted yet
              </h3>
              <p className="text-xs text-on-surface-variant font-sans">
                Post your first listing to start managing applicants.
              </p>
            </div>
          )}
        </div>
      </div>

      {editingJob && (
        <JobEditModal
          job={editingJob}
          onClose={() => setEditingJob(null)}
          onUpdate={() => {
            setEditingJob(null);
            loadPostedJobs();
          }}
        />
      )}

      {viewingApplicantsFor && (
        <ApplicantsModal
          job={viewingApplicantsFor}
          onClose={() => setViewingApplicantsFor(null)}
        />
      )}
    </>
  );
};

export default PostedJobs;
