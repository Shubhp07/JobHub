import React, { useState, useEffect } from "react";
import { API_BASE_URL } from '../../config';

const JobEditModal = ({ job, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    salaryMin: "",
    salaryMax: "",
    status: "",
    requirements: "",
    jobType: "",
    experienceLevel: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Populate form data on job change
  useEffect(() => {
    if (job) {
      setFormData({
        title: job.title || "",
        description: job.description || "",
        location: job.location || "",
        salaryMin: job.salaryMin != null ? job.salaryMin.toString() : "",
        salaryMax: job.salaryMax != null ? job.salaryMax.toString() : "",
        status: job.status || "ACTIVE",
        requirements: job.requirements || "",
        jobType: job.jobType || "",
        experienceLevel: job.experienceLevel || "",
      });
    }
  }, [job]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "salaryMin" || name === "salaryMax") {
      // Allow only numbers and decimal points
      setFormData((prev) => ({
        ...prev,
        [name]: value.replace(/[^\d.]/g, ""),
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Basic form validation
  const validateForm = () => {
    if (!formData.title.trim()) {
      setError("Title is required");
      return false;
    }
    if (!formData.location.trim()) {
      setError("Location is required");
      return false;
    }
    if (!formData.requirements.trim()) {
      setError("Requirements are required");
      return false;
    }
    if (!formData.jobType) {
      setError("Job type is required");
      return false;
    }
    if (!formData.experienceLevel) {
      setError("Experience level is required");
      return false;
    }
    if (!formData.salaryMin) {
      setError("Minimum salary is required");
      return false;
    }
    if (!formData.salaryMax) {
      setError("Maximum salary is required");
      return false;
    }
    if (parseFloat(formData.salaryMin) >= parseFloat(formData.salaryMax)) {
      setError("Maximum salary must be greater than minimum salary");
      return false;
    }
    setError(null);
    return true;
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token missing");

      const payload = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        salaryMin: parseFloat(formData.salaryMin),
        salaryMax: parseFloat(formData.salaryMax),
        status: formData.status,
        requirements: formData.requirements,
        jobType: formData.jobType,
        experienceLevel: formData.experienceLevel,
      };

      const response = await fetch(`${API_BASE_URL}/api/jobs/${job.id}`, {
        method: "PUT",
        credentials: "include", headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Failed to update job");
      }

      if (onUpdate) onUpdate();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBackgroundClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50"
      onClick={handleBackgroundClick}
      aria-modal="true"
      role="dialog"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-surface-bright border border-line rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-auto shadow-2xl text-on-surface"
        noValidate
      >
        <h2 className="text-2xl font-serif font-normal mb-6 text-on-surface">
          Edit Job: {job.title}
        </h2>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-3 text-rose-700 dark:text-rose-300 text-xs font-medium" role="alert">
            {error}
          </div>
        )}

        {/* Title */}
        <div className="mb-5">
          <label htmlFor="title" className="block text-sm font-medium text-on-surface-variant mb-1">
            Title <span className="text-rose-600 dark:text-rose-400">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            disabled={loading}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-on-surface focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            required
          />
        </div>

        {/* Requirements */}
        <div className="mb-5">
          <label htmlFor="requirements" className="block text-sm font-medium text-on-surface-variant mb-1">
            Requirements <span className="text-rose-600 dark:text-rose-400">*</span>
          </label>
          <textarea
            id="requirements"
            name="requirements"
            rows={4}
            value={formData.requirements}
            onChange={handleChange}
            disabled={loading}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-on-surface focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            required
          />
        </div>

        {/* Job Type */}
        <div className="mb-5">
          <label htmlFor="jobType" className="block text-sm font-medium text-on-surface-variant mb-1">
            Job Type <span className="text-rose-600 dark:text-rose-400">*</span>
          </label>
          <select
            id="jobType"
            name="jobType"
            value={formData.jobType}
            onChange={handleChange}
            disabled={loading}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-on-surface focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            required
          >
            <option value="">Select Job Type</option>
            <option value="FULL_TIME">Full-Time</option>
            <option value="PART_TIME">Part-Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERNSHIP">Internship</option>
          </select>
        </div>

        {/* Experience Level */}
        <div className="mb-5">
          <label htmlFor="experienceLevel" className="block text-sm font-medium text-on-surface-variant mb-1">
            Experience Level <span className="text-rose-600 dark:text-rose-400">*</span>
          </label>
          <select
            id="experienceLevel"
            name="experienceLevel"
            value={formData.experienceLevel}
            onChange={handleChange}
            disabled={loading}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-on-surface focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            required
          >
            <option value="">Select Experience Level</option>
            <option value="ENTRY_LEVEL">Entry Level</option>
            <option value="MID_LEVEL">Mid Level</option>
            <option value="SENIOR_LEVEL">Senior Level</option>
            <option value="EXECUTIVE">Executive Level</option>
          </select>
        </div>

        {/* Location */}
        <div className="mb-5">
          <label htmlFor="location" className="block text-sm font-medium text-on-surface-variant mb-1">
            Location <span className="text-rose-600 dark:text-rose-400">*</span>
          </label>
          <input
            id="location"
            name="location"
            type="text"
            value={formData.location}
            onChange={handleChange}
            disabled={loading}
            required
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-on-surface focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
        </div>

        {/* Salary Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div>
            <label htmlFor="salaryMin" className="block text-sm font-medium text-on-surface-variant mb-1">
              Minimum Salary
            </label>
            <input
              id="salaryMin"
              name="salaryMin"
              type="text"
              value={formData.salaryMin}
              onChange={handleChange}
              disabled={loading}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-on-surface focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              placeholder="0"
            />
          </div>
          <div>
            <label htmlFor="salaryMax" className="block text-sm font-medium text-on-surface-variant mb-1">
              Maximum Salary
            </label>
            <input
              id="salaryMax"
              name="salaryMax"
              type="text"
              value={formData.salaryMax}
              onChange={handleChange}
              disabled={loading}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-on-surface focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              placeholder="0"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-line">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2 rounded-full bg-surface-bright border border-line text-on-surface hover:bg-surface-variant transition-all text-xs font-semibold shadow-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-6 py-2 rounded-full text-white text-xs font-semibold ${
              loading ? "bg-stone-400 cursor-not-allowed" : "bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 shadow-sm"
            } transition-all`}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default JobEditModal;
