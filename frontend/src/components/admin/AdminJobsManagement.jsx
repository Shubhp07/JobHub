import React, { useState, useEffect, useCallback } from "react";
import {
  MapPin,
  Users,
  Eye,
  Edit,
  Trash2,
  Briefcase,
  Building2,
  Calendar,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  getAdminJobs,
  deleteAdminJob,
  updateAdminJobStatus,
} from "../../api/admin";
import PageHeader from "../shared/PageHeader";
import AdminJobEditModal from "./AdminJobEditModal";
import JobDetailsModal from "../dashboard/JobDetailsModal";
import ApplicantsModal from "../dashboard/ApplicantsModal";

const getStatusBadgeClass = (status) => {
  switch ((status || "").toUpperCase()) {
    case "ACTIVE":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800";
    case "PAUSED":
      return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800";
    case "CLOSED":
      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800";
    case "DRAFT":
      return "bg-surface-variant text-on-surface-variant border-line";
    default:
      return "bg-surface-variant text-on-surface-variant border-line";
  }
};

const formatSalary = (job) => {
  if (job.salaryMin != null && job.salaryMax != null) {
    return `$${Number(job.salaryMin).toLocaleString()} – $${Number(job.salaryMax).toLocaleString()}`;
  }
  if (job.salaryMin != null) return `From $${Number(job.salaryMin).toLocaleString()}`;
  if (job.salaryMax != null) return `Up to $${Number(job.salaryMax).toLocaleString()}`;
  return "Salary not specified";
};

const AdminJobsManagement = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editingJob, setEditingJob] = useState(null);
  const [viewingJob, setViewingJob] = useState(null);
  const [viewingApplicantsFor, setViewingApplicantsFor] = useState(null);
  const [busyJobId, setBusyJobId] = useState(null);

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminJobs({
        keyword: searchTerm,
        status: statusFilter,
        page: 0,
        size: 100,
      });
      setJobs(data.content || []);
    } catch (err) {
      setError(err.message || "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadJobs();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadJobs]);

  const handleStatusChange = async (job, nextStatus) => {
    if (!nextStatus || nextStatus === job.status) return;
    try {
      setBusyJobId(job.id);
      const updated = await updateAdminJobStatus(job.id, nextStatus);
      setJobs((prev) => prev.map((item) => (item.id === job.id ? updated : item)));
      toast.success(`Updated "${job.title}" status to ${nextStatus}.`);
    } catch (err) {
      toast.error(err.message || "Failed to update job status.");
    } finally {
      setBusyJobId(null);
    }
  };

  const handleDeleteJob = async (job) => {
    if (
      !window.confirm(
        `Are you sure you want to permanently delete "${job.title}"? This will also remove its applications.`
      )
    ) {
      return;
    }

    try {
      setBusyJobId(job.id);
      await deleteAdminJob(job.id);
      setJobs((prev) => prev.filter((item) => item.id !== job.id));
      toast.success(`Deleted job "${job.title}".`);
    } catch (err) {
      toast.error(err.message || "Failed to delete job.");
    } finally {
      setBusyJobId(null);
    }
  };

  return (
    <>
      <div className="min-h-full bg-surface flex-1">
        <PageHeader
          title="All Jobs"
          subtitle="Inspect, edit, change status, or remove any job listing across the platform."
          showSearch={true}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search by title, company, location, or employer..."
          showViewToggle={false}
        >
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter jobs by status"
            className="px-3.5 py-2 text-xs font-medium border border-line rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-surface-bright text-on-surface cursor-pointer shadow-sm"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PAUSED">Paused</option>
            <option value="CLOSED">Closed</option>
            <option value="DRAFT">Draft</option>
          </select>
        </PageHeader>

        <div className="p-8 max-w-7xl mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-mono text-on-surface-variant">
              Showing <span className="font-semibold text-on-surface">{jobs.length}</span>{" "}
              {jobs.length === 1 ? "job" : "jobs"}
            </p>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm animate-pulse space-y-3"
                >
                  <div className="h-5 bg-surface-variant rounded w-1/3" />
                  <div className="h-3 bg-surface-variant/70 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-surface-bright rounded-2xl border border-rose-200 dark:border-rose-800 p-8 text-center shadow-sm">
              <p className="font-serif text-lg text-on-surface mb-1">Could not load jobs</p>
              <p className="text-xs text-rose-600 dark:text-rose-400 mb-4">{error}</p>
              <button
                type="button"
                onClick={loadJobs}
                className="px-5 py-2 rounded-full bg-stone-900 dark:bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
              >
                Try again
              </button>
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-surface-bright rounded-2xl border border-line p-12 text-center shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-surface-variant border border-line flex items-center justify-center mx-auto mb-4">
                <Briefcase className="w-5 h-5 text-on-surface-variant" />
              </div>
              <h3 className="text-xl font-serif font-normal text-on-surface mb-1">
                No jobs found
              </h3>
              <p className="text-xs text-on-surface-variant">
                Try adjusting your search query or status filter.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => {
                const isBusy = busyJobId === job.id;
                return (
                  <div
                    key={job.id}
                    className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h2
                            onClick={() => setViewingJob(job)}
                            className="text-xl font-serif font-normal text-on-surface hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer transition-colors"
                          >
                            {job.title}
                          </h2>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold border ${getStatusBadgeClass(
                              job.status
                            )}`}
                          >
                            {job.status || "ACTIVE"}
                          </span>
                          <span className="font-mono text-[10px] text-on-surface-variant">
                            ID #{job.id}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-on-surface-variant">
                          {job.company && (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400">
                              <Building2 className="w-3.5 h-3.5" />
                              {job.company}
                            </span>
                          )}
                          {job.employerName && (
                            <span className="inline-flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-on-surface-variant" />
                              Posted by {job.employerName}
                            </span>
                          )}
                          {job.location && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-on-surface-variant" />
                              {job.location}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-on-surface-variant" />
                            {job.createdAt
                              ? new Date(job.createdAt).toLocaleDateString()
                              : "Recently"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap shrink-0">
                        <select
                          value={job.status || "ACTIVE"}
                          disabled={isBusy}
                          onChange={(e) => handleStatusChange(job, e.target.value)}
                          aria-label={`Change status for ${job.title}`}
                          className="px-3 py-1.5 text-xs font-medium border border-line rounded-full bg-surface-bright text-on-surface focus:outline-none focus:border-indigo-500 cursor-pointer"
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="PAUSED">Paused</option>
                          <option value="CLOSED">Closed</option>
                          <option value="DRAFT">Draft</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => setViewingApplicantsFor(job)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-on-surface bg-surface-bright border border-line hover:bg-surface-variant rounded-full transition-colors"
                        >
                          <Users className="w-3.5 h-3.5 text-on-surface-variant" />
                          {job.applicationCount ?? 0} Applicants
                        </button>

                        <button
                          type="button"
                          onClick={() => setViewingJob(job)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-on-surface bg-surface-bright border border-line hover:bg-surface-variant rounded-full transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-on-surface-variant" />
                          View
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingJob(job)}
                          disabled={isBusy}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 rounded-full transition-colors shadow-sm"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteJob(job)}
                          disabled={isBusy}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-full transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-line text-xs text-on-surface-variant flex-wrap gap-2">
                      <span className="font-serif text-sm text-on-surface">
                        {formatSalary(job)}
                      </span>
                      <div className="flex items-center gap-2">
                        {job.jobType && (
                          <span className="px-2.5 py-0.5 rounded-full bg-surface border border-line font-mono text-[10px]">
                            {job.jobType}
                          </span>
                        )}
                        {job.experienceLevel && (
                          <span className="px-2.5 py-0.5 rounded-full bg-surface border border-line font-mono text-[10px]">
                            {job.experienceLevel}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {editingJob && (
        <AdminJobEditModal
          job={editingJob}
          onClose={() => setEditingJob(null)}
          onSaved={(updatedJob) => {
            setJobs((prev) =>
              prev.map((item) => (item.id === updatedJob.id ? updatedJob : item))
            );
            toast.success(`Updated "${updatedJob.title}".`);
          }}
        />
      )}

      {viewingJob && (
        <JobDetailsModal job={viewingJob} onClose={() => setViewingJob(null)} />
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

export default AdminJobsManagement;
