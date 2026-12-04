import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { updateAdminJob } from "../../api/admin";

const INPUT_CLS =
  "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder-on-surface-variant focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all";

const LABEL_CLS = "block text-xs font-semibold text-on-surface-variant mb-1.5";

const AdminJobEditModal = ({ job, onClose, onSaved }) => {
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    description: "",
    requirements: "",
    location: "",
    jobType: "FULL_TIME",
    experienceLevel: "MID_LEVEL",
    status: "ACTIVE",
    salaryMin: "",
    salaryMax: "",
    jobLink: "",
    skillsText: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (job) {
      setFormData({
        title: job.title || "",
        company: job.company || "",
        description: job.description || "",
        requirements: job.requirements || "",
        location: job.location || "",
        jobType: job.jobType || "FULL_TIME",
        experienceLevel: job.experienceLevel || "MID_LEVEL",
        status: job.status || "ACTIVE",
        salaryMin: job.salaryMin != null ? String(job.salaryMin) : "",
        salaryMax: job.salaryMax != null ? String(job.salaryMax) : "",
        jobLink: job.jobLink || "",
        skillsText: Array.isArray(job.skills) ? job.skills.join(", ") : "",
      });
    }
  }, [job]);

  if (!job) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "salaryMin" || name === "salaryMax") {
      setFormData((prev) => ({ ...prev, [name]: value.replace(/[^\d.]/g, "") }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return setError("Title is required.");
    if (!formData.description.trim()) return setError("Description is required.");
    if (!formData.requirements.trim()) return setError("Requirements are required.");

    const minVal = formData.salaryMin !== "" ? parseFloat(formData.salaryMin) : null;
    const maxVal = formData.salaryMax !== "" ? parseFloat(formData.salaryMax) : null;
    if (minVal != null && maxVal != null && minVal > maxVal) {
      return setError("Maximum salary must be greater than or equal to minimum salary.");
    }

    setLoading(true);
    setError(null);

    try {
      const skills = formData.skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const updated = await updateAdminJob(job.id, {
        title: formData.title.trim(),
        company: formData.company.trim() || null,
        description: formData.description.trim(),
        requirements: formData.requirements.trim(),
        location: formData.location.trim() || null,
        jobType: formData.jobType,
        experienceLevel: formData.experienceLevel,
        status: formData.status,
        salaryMin: minVal,
        salaryMax: maxVal,
        jobLink: formData.jobLink.trim() || null,
        skills,
      });

      onSaved?.(updated);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to update job.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-line bg-surface-bright p-6 sm:p-8 shadow-2xl text-on-surface"
        noValidate
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-2 rounded-full text-on-surface-variant hover:bg-surface-variant hover:text-on-surface transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 pr-8">
          <h2 className="text-2xl font-serif font-normal text-on-surface">Edit Job Listing</h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Job ID #{job.id} {job.employerName ? `• Posted by ${job.employerName}` : ""}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-3 text-rose-700 dark:text-rose-300 text-xs font-medium" role="alert">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="admin-job-title" className={LABEL_CLS}>
                Job Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="admin-job-title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
                required
              />
            </div>

            <div>
              <label htmlFor="admin-job-company" className={LABEL_CLS}>
                Company
              </label>
              <input
                id="admin-job-company"
                name="company"
                type="text"
                value={formData.company}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="admin-job-status" className={LABEL_CLS}>
                Status
              </label>
              <select
                id="admin-job-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
              >
                <option value="ACTIVE">Active</option>
                <option value="PAUSED">Paused</option>
                <option value="CLOSED">Closed</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>

            <div>
              <label htmlFor="admin-job-type" className={LABEL_CLS}>
                Job Type
              </label>
              <select
                id="admin-job-type"
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
              >
                <option value="FULL_TIME">Full-Time</option>
                <option value="PART_TIME">Part-Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="REMOTE">Remote</option>
                <option value="FREELANCE">Freelance</option>
                <option value="INTERNSHIP">Internship</option>
              </select>
            </div>

            <div>
              <label htmlFor="admin-job-exp" className={LABEL_CLS}>
                Experience Level
              </label>
              <select
                id="admin-job-exp"
                name="experienceLevel"
                value={formData.experienceLevel}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
              >
                <option value="ENTRY_LEVEL">Entry Level</option>
                <option value="MID_LEVEL">Mid Level</option>
                <option value="SENIOR_LEVEL">Senior Level</option>
                <option value="EXECUTIVE">Executive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="admin-job-location" className={LABEL_CLS}>
                Location
              </label>
              <input
                id="admin-job-location"
                name="location"
                type="text"
                value={formData.location}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label htmlFor="admin-job-salary-min" className={LABEL_CLS}>
                Min Salary (USD)
              </label>
              <input
                id="admin-job-salary-min"
                name="salaryMin"
                type="text"
                value={formData.salaryMin}
                onChange={handleChange}
                disabled={loading}
                placeholder="e.g. 80000"
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label htmlFor="admin-job-salary-max" className={LABEL_CLS}>
                Max Salary (USD)
              </label>
              <input
                id="admin-job-salary-max"
                name="salaryMax"
                type="text"
                value={formData.salaryMax}
                onChange={handleChange}
                disabled={loading}
                placeholder="e.g. 120000"
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-job-description" className={LABEL_CLS}>
              Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="admin-job-description"
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              disabled={loading}
              className={INPUT_CLS}
              required
            />
          </div>

          <div>
            <label htmlFor="admin-job-requirements" className={LABEL_CLS}>
              Requirements <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="admin-job-requirements"
              name="requirements"
              rows={3}
              value={formData.requirements}
              onChange={handleChange}
              disabled={loading}
              className={INPUT_CLS}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="admin-job-skills" className={LABEL_CLS}>
                Skills (comma-separated)
              </label>
              <input
                id="admin-job-skills"
                name="skillsText"
                type="text"
                value={formData.skillsText}
                onChange={handleChange}
                disabled={loading}
                placeholder="React, Java, PostgreSQL"
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label htmlFor="admin-job-link" className={LABEL_CLS}>
                External Job Link
              </label>
              <input
                id="admin-job-link"
                name="jobLink"
                type="url"
                value={formData.jobLink}
                onChange={handleChange}
                disabled={loading}
                placeholder="https://..."
                className={INPUT_CLS}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-5 mt-6 border-t border-line">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2 rounded-full bg-surface-bright border border-line text-on-surface hover:bg-surface-variant text-xs font-semibold transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-6 py-2 rounded-full text-white text-xs font-semibold transition-all shadow-sm ${
              loading ? "bg-stone-400 cursor-not-allowed" : "bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminJobEditModal;
