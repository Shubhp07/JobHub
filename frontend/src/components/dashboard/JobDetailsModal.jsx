import React from "react";
import { X, MapPin, Clock, DollarSign, Users, Calendar, Check } from "lucide-react";

export default function JobDetailsModal({
  job,
  onClose,
  onApply,
  isApplied = false,
  isApplying = false,
}) {
  if (!job) return null;

  // Helper to parse multi-line strings or arrays into arrays of strings
  const parseList = (value) => {
    if (Array.isArray(value)) return value;
    if (typeof value === "string")
      return value.split("\n").filter((line) => line.trim() !== "");
    return [];
  };

  const requirements = parseList(job.requirements);
  const benefits = parseList(job.benefits);

  // Format application deadline safely or show 'N/A' if absent
  const formattedDeadline = job.applicationDeadline
    ? new Date(job.applicationDeadline).toLocaleDateString()
    : "N/A";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-modal-title"
    >
      <div className="relative max-w-xl w-full bg-white border border-stone-200/80 rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto text-stone-900">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close job details"
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors focus:outline-none"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <h2 id="job-modal-title" className="text-2xl font-serif font-normal text-stone-900 mb-1">
          {job.title || "Untitled Job"}
        </h2>
        <p className="text-sm font-sans font-semibold text-indigo-600 mb-4">
          {job.company || "Unknown Company"}
        </p>

        {/* Metadata */}
        <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2.5 text-xs text-stone-500 font-sans">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-stone-400" aria-hidden="true" />
            {job.location || "Location not specified"}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-stone-400" aria-hidden="true" />
            {job.jobType || "Job type not specified"}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-stone-400" aria-hidden="true" />
            {job.experienceLevel || "Experience level not specified"}
          </span>
          <span className="flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 text-stone-400" aria-hidden="true" />
            {job.salaryMin && job.salaryMax
              ? `$${job.salaryMin.toLocaleString()} – $${job.salaryMax.toLocaleString()}`
              : "Salary not specified"}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-stone-400" aria-hidden="true" />
            {formattedDeadline}
          </span>
        </div>

        <hr className="mb-6 border-stone-100" />

        {/* Job Description */}
        <section className="mb-6">
          <h3 className="text-base font-serif font-normal text-stone-900 mb-2">Job Description</h3>
          <p className="whitespace-pre-wrap text-sm text-stone-600 leading-relaxed font-sans">
            {job.description || "No description provided."}
          </p>
        </section>

        {/* Requirements */}
        {requirements.length > 0 && (
          <section className="mb-6">
            <h3 className="text-base font-serif font-normal text-stone-900 mb-2">Requirements</h3>
            <ul className="list-disc list-inside text-sm text-stone-600 space-y-1 font-sans">
              {requirements.map((req, index) => (
                <li key={index}>{req}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Benefits */}
        {benefits.length > 0 && (
          <section className="mb-6">
            <h3 className="text-base font-serif font-normal text-stone-900 mb-2">Benefits & Perks</h3>
            <ul className="list-disc list-inside text-sm text-stone-600 space-y-1 font-sans">
              {benefits.map((benefit, index) => (
                <li key={index}>{benefit}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Actions */}
        <div className="mt-4 pt-4 border-t border-stone-100 flex flex-wrap items-center gap-3">
          {onApply && (
            <button
              type="button"
              onClick={() => onApply(job)}
              disabled={isApplied || isApplying}
              className={`inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs font-semibold shadow-sm transition-all ${
                isApplied
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                  : isApplying
                    ? "bg-stone-700 text-white opacity-75 cursor-wait"
                    : "bg-stone-900 text-white hover:bg-indigo-700 active:scale-[0.98]"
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
          )}

          {job.jobLink ? (
            <a
              href={job.jobLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-block px-6 py-2.5 rounded-full shadow-sm transition-all text-xs font-semibold ${
                onApply
                  ? "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                  : "bg-stone-900 text-white hover:bg-indigo-700"
              }`}
            >
              Apply on Company Portal →
            </a>
          ) : (
            !onApply && (
              <p className="text-stone-400 italic text-xs font-sans">
                Application link not provided.
              </p>
            )
          )}
        </div>
      </div>
    </div>
  );
}
