import React, { useState, useEffect, useMemo } from "react";
import {
  MapPin,
  Clock,
  Bookmark,
  BookmarkCheck,
  Users,
  Calendar,
  Star,
  Eye,
  Check,
  X,
  Briefcase,
} from "lucide-react";
import { toast } from "react-toastify";
import { getAllJobs } from "../../api/jobs";
import {
  applyToJob as apiApplyToJob,
  getMyApplications,
  getSavedJobs,
  saveJob as apiSaveJob,
  removeSavedJob as apiRemoveSavedJob,
} from "../../api/applications";
import PageHeader from "../shared/PageHeader";
import JobDetailsModal from "./JobDetailsModal";
import { useAuth } from "../../context/AuthContext";

const JOB_TYPE_LABELS = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  REMOTE: "Remote",
  FREELANCE: "Freelance",
  INTERNSHIP: "Internship",
};

const EXPERIENCE_LABELS = {
  ENTRY_LEVEL: "Entry Level",
  MID_LEVEL: "Mid Level",
  SENIOR_LEVEL: "Senior Level",
  EXECUTIVE: "Executive",
};

const formatEnumLabel = (value, map) => {
  if (!value) return "";
  if (map[value]) return map[value];
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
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

const getCompanyInitial = (company) => {
  if (!company || typeof company !== "string") return "J";
  return company.trim().charAt(0).toUpperCase() || "J";
};

const JobsPage = ({ onNavigate }) => {
  const { user, updateUser } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [jobTypeFilter, setJobTypeFilter] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("list");

  const [savedJobs, setSavedJobs] = useState(new Set());
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  const loadJobsData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAllJobs(0, 50);
      setJobs(response.content || []);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
      setError(err.message || "Unable to load open roles right now.");
    } finally {
      setLoading(false);
    }

    try {
      const [appsResult, savedResult] = await Promise.allSettled([
        getMyApplications(),
        getSavedJobs(),
      ]);

      if (appsResult.status === "fulfilled") {
        const appliedIds = new Set(
          (appsResult.value.content || []).map((app) => app.jobId)
        );
        setAppliedJobs(appliedIds);
      }

      if (savedResult.status === "fulfilled") {
        const savedIds = new Set(
          (savedResult.value.content || []).map((job) => job.id)
        );
        setSavedJobs(savedIds);
      }
    } catch (err) {
      console.error("Failed to fetch user job states:", err);
    }
  };

  useEffect(() => {
    loadJobsData();
  }, []);

  const handleApplyClick = async (job) => {
    if (appliedJobs.has(job.id) || applyingJobId === job.id) return;

    if (user?.userType === "JOBSEEKER" && user?.profileCompleted === false) {
      toast.warning("Please complete your profile before applying to jobs.");
      if (onNavigate) onNavigate("profile");
      return;
    }

    setApplyingJobId(job.id);
    try {
      await apiApplyToJob(job.id);
      setAppliedJobs((prev) => new Set(prev).add(job.id));
      toast.success(`Successfully applied to ${job.title}!`);
    } catch (err) {
      console.error("Failed to apply for job:", err);
      if (
        err.message &&
        err.message.toLowerCase().includes("complete your profile")
      ) {
        updateUser({ profileCompleted: false });
        toast.warning(err.message);
        if (onNavigate) onNavigate("profile");
      } else if (
        err.message &&
        err.message.toLowerCase().includes("already applied")
      ) {
        setAppliedJobs((prev) => new Set(prev).add(job.id));
        toast.info("You have already applied for this job.");
      } else {
        toast.error(err.message || "Failed to apply for job.");
      }
    } finally {
      setApplyingJobId(null);
    }
  };

  const toggleSaveJob = async (jobId) => {
    const currentlySaved = savedJobs.has(jobId);

    setSavedJobs((prev) => {
      const next = new Set(prev);
      if (currentlySaved) next.delete(jobId);
      else next.add(jobId);
      return next;
    });

    try {
      if (currentlySaved) {
        await apiRemoveSavedJob(jobId);
      } else {
        await apiSaveJob(jobId);
      }
    } catch (err) {
      // Revert optimistic update if backend request fails
      setSavedJobs((prev) => {
        const reverted = new Set(prev);
        if (currentlySaved) reverted.add(jobId);
        else reverted.delete(jobId);
        return reverted;
      });
      toast.error(err.message || "Could not update saved job.");
    }
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setLocationFilter("");
    setJobTypeFilter("");
    setExperienceFilter("");
    setShowSavedOnly(false);
  };

  const hasActiveFilters = Boolean(
    searchTerm.trim() ||
      locationFilter.trim() ||
      jobTypeFilter ||
      experienceFilter ||
      showSavedOnly
  );

  const filteredAndSortedJobs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const locQuery = locationFilter.trim().toLowerCase();

    const filtered = jobs.filter((job) => {
      const title = (job.title || "").toLowerCase();
      const company = (job.company || "").toLowerCase();
      const location = (job.location || "").toLowerCase();
      const skillsText = Array.isArray(job.skills)
        ? job.skills.join(" ").toLowerCase()
        : "";

      const matchesSearch =
        !query ||
        title.includes(query) ||
        company.includes(query) ||
        skillsText.includes(query);

      const matchesLocation = !locQuery || location.includes(locQuery);
      const matchesType = !jobTypeFilter || job.jobType === jobTypeFilter;
      const matchesExperience =
        !experienceFilter || job.experienceLevel === experienceFilter;
      const matchesSaved = !showSavedOnly || savedJobs.has(job.id);

      return (
        matchesSearch &&
        matchesLocation &&
        matchesType &&
        matchesExperience &&
        matchesSaved
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "salary_desc") {
        const aMax = Number(a.salaryMax ?? a.salaryMin ?? 0);
        const bMax = Number(b.salaryMax ?? b.salaryMin ?? 0);
        return bMax - aMax;
      }
      if (sortBy === "title_asc") {
        return (a.title || "").localeCompare(b.title || "");
      }
      const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bDate - aDate;
    });
  }, [
    jobs,
    searchTerm,
    locationFilter,
    jobTypeFilter,
    experienceFilter,
    showSavedOnly,
    savedJobs,
    sortBy,
  ]);

  const activeFilterChips = [
    searchTerm.trim() && {
      key: "search",
      label: `Search: "${searchTerm.trim()}"`,
      onClear: () => setSearchTerm(""),
    },
    locationFilter.trim() && {
      key: "location",
      label: `Location: ${locationFilter.trim()}`,
      onClear: () => setLocationFilter(""),
    },
    jobTypeFilter && {
      key: "jobType",
      label: formatEnumLabel(jobTypeFilter, JOB_TYPE_LABELS),
      onClear: () => setJobTypeFilter(""),
    },
    experienceFilter && {
      key: "experience",
      label: formatEnumLabel(experienceFilter, EXPERIENCE_LABELS),
      onClear: () => setExperienceFilter(""),
    },
    showSavedOnly && {
      key: "saved",
      label: "Saved Roles",
      onClear: () => setShowSavedOnly(false),
    },
  ].filter(Boolean);

  return (
    <div className="min-h-full bg-surface flex-1">
      <PageHeader
        title="Explore Open Roles"
        subtitle="Discover curated opportunities that match your skills and experience."
        showSearch={true}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search roles, companies, or skills..."
        showViewToggle={true}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      >
        {/* Location Filter */}
        <div className="relative w-full sm:w-44">
          <MapPin className="w-3.5 h-3.5 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Location..."
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            aria-label="Filter by location"
            className="w-full pl-9 pr-3.5 py-2 text-xs border border-line rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-surface-bright text-on-surface placeholder-on-surface-variant shadow-sm transition-all"
          />
        </div>

        {/* Job Type Filter */}
        <select
          value={jobTypeFilter}
          onChange={(e) => setJobTypeFilter(e.target.value)}
          aria-label="Filter by job type"
          className="px-3.5 py-2 text-xs font-medium border border-line rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-surface-bright text-on-surface cursor-pointer shadow-sm transition-all"
        >
          <option value="">All Job Types</option>
          <option value="FULL_TIME">Full-time</option>
          <option value="PART_TIME">Part-time</option>
          <option value="CONTRACT">Contract</option>
          <option value="REMOTE">Remote</option>
          <option value="FREELANCE">Freelance</option>
          <option value="INTERNSHIP">Internship</option>
        </select>

        {/* Experience Level Filter */}
        <select
          value={experienceFilter}
          onChange={(e) => setExperienceFilter(e.target.value)}
          aria-label="Filter by experience level"
          className="px-3.5 py-2 text-xs font-medium border border-line rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-surface-bright text-on-surface cursor-pointer shadow-sm transition-all"
        >
          <option value="">All Levels</option>
          <option value="ENTRY_LEVEL">Entry Level</option>
          <option value="MID_LEVEL">Mid Level</option>
          <option value="SENIOR_LEVEL">Senior Level</option>
          <option value="EXECUTIVE">Executive</option>
        </select>

        {/* All vs Saved Toggle */}
        <div className="flex items-center border border-line rounded-full bg-surface-variant p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowSavedOnly(false)}
            className={`py-1.5 px-3 rounded-full text-xs font-semibold transition-all ${
              !showSavedOnly
                ? "bg-surface-bright text-on-surface shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            All Roles
          </button>
          <button
            type="button"
            onClick={() => setShowSavedOnly(true)}
            className={`py-1.5 px-3 rounded-full text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
              showSavedOnly
                ? "bg-surface-bright text-on-surface shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span>Saved</span>
            <span className="font-mono text-[10px] px-1.5 rounded-full bg-surface-variant text-on-surface-variant">
              {savedJobs.size}
            </span>
          </button>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 px-2 py-1 transition-colors"
          >
            Clear all
          </button>
        )}
      </PageHeader>

      <div className="p-8 max-w-7xl mx-auto">
        <section className="space-y-5">
            {/* Toolbar: Count, Active Chips & Sort */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-mono text-on-surface-variant">
                  Showing{" "}
                  <span className="font-semibold text-on-surface">
                    {filteredAndSortedJobs.length}
                  </span>{" "}
                  of {jobs.length} roles
                </p>

                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onClear}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-surface-bright border border-line text-on-surface hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shadow-2xs"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3 text-on-surface-variant" />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-on-surface-variant font-sans">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort jobs"
                  className="text-xs font-medium border border-line rounded-full px-3.5 py-1.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-surface-bright text-on-surface cursor-pointer shadow-sm"
                >
                  <option value="newest">Newest first</option>
                  <option value="salary_desc">Highest salary</option>
                  <option value="title_asc">Title A–Z</option>
                </select>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="space-y-4">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm animate-pulse space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5 flex-1">
                        <div className="w-11 h-11 rounded-xl bg-surface-variant" />
                        <div className="space-y-2 flex-1 max-w-sm">
                          <div className="h-5 bg-surface-variant rounded-lg w-3/4" />
                          <div className="h-3 bg-surface-variant/70 rounded-lg w-1/2" />
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-surface-variant/70" />
                    </div>
                    <div className="h-3 bg-surface-variant/70 rounded-lg w-full" />
                    <div className="h-3 bg-surface-variant/70 rounded-lg w-2/3" />
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <div className="bg-surface-bright rounded-2xl border border-line p-10 text-center shadow-sm">
                <p className="font-serif text-xl text-on-surface mb-1">
                  Could not load roles
                </p>
                <p className="text-xs text-on-surface-variant mb-5">{error}</p>
                <button
                  type="button"
                  onClick={loadJobsData}
                  className="px-5 py-2 rounded-full bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-sm"
                >
                  Try again
                </button>
              </div>
            )}

            {/* Jobs List / Grid */}
            {!loading && !error && filteredAndSortedJobs.length > 0 && (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 gap-5"
                    : "space-y-4"
                }
              >
                {filteredAndSortedJobs.map((job) => {
                  const isSaved = savedJobs.has(job.id);
                  const isApplied = appliedJobs.has(job.id);
                  const isApplying = applyingJobId === job.id;
                  const skills = Array.isArray(job.skills)
                    ? job.skills.filter(Boolean)
                    : [];

                  return (
                    <article
                      key={job.id}
                      className="bg-surface-bright rounded-2xl border border-line p-5 sm:p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 relative group/card overflow-hidden flex flex-col justify-between"
                    >
                      <div className="h-[2px] w-full bg-gradient-to-r from-line via-indigo-400 to-line absolute top-0 left-0 opacity-70 group-hover/card:opacity-100 transition-opacity" />

                      <div>
                        {/* Card Header */}
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="flex items-start gap-3.5 min-w-0 flex-1">
                            {job.companyLogo ? (
                              <img
                                src={job.companyLogo}
                                alt={job.company || "Company logo"}
                                className="w-11 h-11 rounded-xl object-cover border border-line shrink-0 bg-surface"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-xl bg-surface-variant border border-line flex items-center justify-center font-serif text-lg text-on-surface shrink-0">
                                {getCompanyInitial(job.company)}
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <h3
                                  onClick={() => setSelectedJob(job)}
                                  className="text-lg sm:text-xl font-serif font-normal text-on-surface group-hover/card:text-indigo-600 dark:group-hover/card:text-indigo-400 cursor-pointer transition-colors leading-snug"
                                >
                                  {job.title}
                                </h3>
                                {isApplied && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
                                    <Check className="w-3 h-3" />
                                    Applied
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                  {job.company || "Company Confidential"}
                                </span>
                                {job.jobType && (
                                  <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-surface-variant text-on-surface-variant border border-line">
                                    {formatEnumLabel(job.jobType, JOB_TYPE_LABELS)}
                                  </span>
                                )}
                                {Number(job.rating) > 0 && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-on-surface-variant">
                                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                    {Number(job.rating).toFixed(1)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleSaveJob(job.id)}
                            aria-label={
                              isSaved
                                ? `Remove ${job.title} from saved jobs`
                                : `Save ${job.title}`
                            }
                            aria-pressed={isSaved}
                            className={`p-2 rounded-full transition-colors shrink-0 ${
                              isSaved
                                ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400"
                                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-variant"
                            }`}
                          >
                            {isSaved ? (
                              <BookmarkCheck className="w-4 h-4" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        {/* Metadata */}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-on-surface-variant font-sans mb-3">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-on-surface-variant" />
                            {job.location || "Location flexible"}
                          </span>
                          {job.experienceLevel && (
                            <span className="inline-flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-on-surface-variant" />
                              {formatEnumLabel(
                                job.experienceLevel,
                                EXPERIENCE_LABELS
                              )}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-on-surface-variant" />
                            {job.createdAt
                              ? new Date(job.createdAt).toLocaleDateString()
                              : "Recently"}
                          </span>
                          {job.applicationCount != null && (
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-on-surface-variant" />
                              {job.applicationCount}{" "}
                              {job.applicationCount === 1
                                ? "applicant"
                                : "applicants"}
                            </span>
                          )}
                        </div>

                        {/* Description Snippet */}
                        {job.description && (
                          <p className="text-sm text-on-surface-variant leading-relaxed line-clamp-2 font-sans mb-3">
                            {job.description}
                          </p>
                        )}

                        {/* Skills */}
                        {skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-2">
                            {skills.slice(0, 4).map((skill, idx) => (
                              <span
                                key={`${skill}-${idx}`}
                                className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-surface text-on-surface-variant border border-line"
                              >
                                {skill.trim()}
                              </span>
                            ))}
                            {skills.length > 4 && (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-surface text-on-surface-variant border border-line">
                                +{skills.length - 4}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Footer Actions */}
                      <div className="flex items-center justify-between pt-4 mt-4 border-t border-line flex-wrap gap-3">
                        <div className="text-base font-serif font-normal text-on-surface">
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
                            onClick={() => handleApplyClick(job)}
                            disabled={isApplied || isApplying}
                            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm ${
                              isApplied
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 cursor-default shadow-none"
                                : isApplying
                                  ? "bg-stone-700 text-white opacity-75 cursor-wait"
                                  : "bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white active:scale-[0.98]"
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
            )}

            {/* Empty State */}
            {!loading && !error && filteredAndSortedJobs.length === 0 && (
              <div className="text-center py-14 bg-surface-bright rounded-2xl border border-line p-8 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-surface-variant border border-line flex items-center justify-center mx-auto mb-4">
                  <Briefcase className="w-5 h-5 text-on-surface-variant" />
                </div>
                <h3 className="text-xl font-serif font-normal text-on-surface mb-1.5">
                  {jobs.length === 0
                    ? "No open roles available yet"
                    : showSavedOnly && savedJobs.size === 0
                      ? "No saved roles yet"
                      : "No matching roles found"}
                </h3>
                <p className="text-xs text-on-surface-variant font-sans max-w-md mx-auto mb-5">
                  {jobs.length === 0
                    ? "New opportunities from verified employers will appear here soon."
                    : showSavedOnly && savedJobs.size === 0
                      ? "Bookmark roles you are interested in to keep them handy here."
                      : "Try adjusting your search keywords, location, or role filters."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-5 py-2 rounded-full bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-sm"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            )}
          </section>

        {selectedJob && (
          <JobDetailsModal
            job={selectedJob}
            onClose={() => setSelectedJob(null)}
            onApply={handleApplyClick}
            isApplied={appliedJobs.has(selectedJob.id)}
            isApplying={applyingJobId === selectedJob.id}
          />
        )}
      </div>
    </div>
  );
};

export default JobsPage;
