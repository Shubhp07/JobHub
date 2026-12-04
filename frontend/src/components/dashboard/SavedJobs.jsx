import React, { useState, useEffect, useMemo } from "react";
import {
  Bookmark,
  MapPin,
  Clock,
  Trash2,
  Eye,
  Check,
  Briefcase,
} from "lucide-react";
import { toast } from "react-toastify";
import PageHeader from "../shared/PageHeader";
import JobDetailsModal from "./JobDetailsModal";
import {
  getSavedJobs,
  removeSavedJob as apiRemoveSavedJob,
  applyToJob as apiApplyToJob,
  getMyApplications,
} from "../../api/applications";

const formatSalary = (job) => {
  if (job.salaryMin != null && job.salaryMax != null) {
    return `$${Number(job.salaryMin).toLocaleString()} – $${Number(job.salaryMax).toLocaleString()}`;
  }
  if (job.salary) return job.salary;
  return "Competitive compensation";
};

const SavedJobs = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyingJobId, setApplyingJobId] = useState(null);

  useEffect(() => {
    const loadSaved = async () => {
      setLoading(true);
      try {
        const [savedRes, appsRes] = await Promise.allSettled([
          getSavedJobs(),
          getMyApplications(),
        ]);
        if (savedRes.status === "fulfilled") {
          setSavedJobs(savedRes.value?.content || []);
        }
        if (appsRes.status === "fulfilled") {
          setAppliedJobs(
            new Set((appsRes.value?.content || []).map((a) => a.jobId))
          );
        }
      } catch (err) {
        console.error("Failed to fetch saved jobs:", err);
      } finally {
        setLoading(false);
      }
    };
    loadSaved();
  }, []);

  const handleRemoveJob = async (jobId) => {
    const prev = savedJobs;
    setSavedJobs((items) => items.filter((job) => job.id !== jobId));
    try {
      await apiRemoveSavedJob(jobId);
      toast.info("Removed from saved roles.");
    } catch (err) {
      setSavedJobs(prev);
      toast.error(err.message || "Failed to remove saved role.");
    }
  };

  const handleApply = async (job) => {
    if (appliedJobs.has(job.id) || applyingJobId === job.id) return;
    setApplyingJobId(job.id);
    try {
      await apiApplyToJob(job.id);
      setAppliedJobs((prev) => new Set(prev).add(job.id));
      toast.success(`Successfully applied to ${job.title}!`);
    } catch (err) {
      toast.error(err.message || "Failed to apply for role.");
    } finally {
      setApplyingJobId(null);
    }
  };

  const filteredJobs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = savedJobs.filter(
      (job) =>
        !q ||
        (job.title || "").toLowerCase().includes(q) ||
        (job.company || "").toLowerCase().includes(q) ||
        (job.location || "").toLowerCase().includes(q)
    );
    return [...filtered].sort((a, b) => {
      if (sortBy === "salary") {
        return (
          Number(b.salaryMax ?? b.salaryMin ?? 0) -
          Number(a.salaryMax ?? a.salaryMin ?? 0)
        );
      }
      if (sortBy === "title") {
        return (a.title || "").localeCompare(b.title || "");
      }
      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      );
    });
  }, [savedJobs, searchTerm, sortBy]);

  return (
    <div className="min-h-full bg-surface flex-1">
      <PageHeader
        title="Saved Roles"
        subtitle="Bookmarked opportunities ready when you are."
        showSearch={true}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search saved roles..."
        showViewToggle={false}
      >
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort saved jobs"
          className="px-3.5 py-2 text-xs font-medium border border-line rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-surface-bright text-on-surface cursor-pointer shadow-sm"
        >
          <option value="newest">Newest first</option>
          <option value="salary">Highest salary</option>
          <option value="title">Title A–Z</option>
        </select>
      </PageHeader>

      <div className="p-8 max-w-7xl mx-auto space-y-5">
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((idx) => (
              <div
                key={idx}
                className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm animate-pulse h-36"
              />
            ))}
          </div>
        ) : filteredJobs.length > 0 ? (
          <div className="space-y-4">
            {filteredJobs.map((job) => {
              const isApplied = appliedJobs.has(job.id);
              const isApplying = applyingJobId === job.id;
              return (
                <article
                  key={job.id}
                  className="bg-surface-bright rounded-2xl border border-line p-5 sm:p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <h3
                        onClick={() => setSelectedJob(job)}
                        className="text-lg sm:text-xl font-serif font-normal text-on-surface hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer transition-colors"
                      >
                        {job.title}
                      </h3>
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                        {job.company || "Company Confidential"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveJob(job.id)}
                      className="p-2 text-on-surface-variant hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-full transition-colors"
                      aria-label={`Remove ${job.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-on-surface-variant mb-3">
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

                  <div className="flex items-center justify-between pt-4 border-t border-line flex-wrap gap-3">
                    <div className="text-base font-serif text-on-surface">
                      {formatSalary(job)}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedJob(job)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-on-surface bg-surface-bright border border-line hover:bg-surface-variant rounded-full transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-on-surface-variant" />
                        View Role
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApply(job)}
                        disabled={isApplied || isApplying}
                        className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm ${
                          isApplied
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 cursor-default shadow-none"
                            : "bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white"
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
                </article>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-14 bg-surface-bright rounded-2xl border border-line p-8 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-surface-variant border border-line flex items-center justify-center mx-auto mb-4">
              <Bookmark className="w-5 h-5 text-on-surface-variant" />
            </div>
            <h3 className="text-xl font-serif font-normal text-on-surface mb-1.5">
              No saved roles yet
            </h3>
            <p className="text-xs text-on-surface-variant max-w-md mx-auto">
              Bookmark roles from the Jobs page to revisit and apply anytime.
            </p>
          </div>
        )}
      </div>

      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onApply={handleApply}
          isApplied={appliedJobs.has(selectedJob.id)}
          isApplying={applyingJobId === selectedJob.id}
        />
      )}
    </div>
  );
};

export default SavedJobs;
