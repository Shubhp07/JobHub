import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { updateAdminUser } from "../../api/admin";

const INPUT_CLS =
  "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder-on-surface-variant focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all";

const LABEL_CLS = "block text-xs font-semibold text-on-surface-variant mb-1.5";

const AdminUserEditModal = ({ user, currentAdminEmail, onClose, onSaved }) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    title: "",
    bio: "",
    userType: "JOBSEEKER",
    jobSearchStatus: "OPEN_TO_OPPORTUNITIES",
    emailVerified: true,
    isActive: true,
    enabled: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        location: user.location || "",
        title: user.title || "",
        bio: user.bio || "",
        userType: (user.userType || "JOBSEEKER").toUpperCase(),
        jobSearchStatus: user.jobSearchStatus || "OPEN_TO_OPPORTUNITIES",
        emailVerified: user.emailVerified ?? true,
        isActive: user.isActive ?? true,
        enabled: user.enabled ?? true,
      });
    }
  }, [user]);

  if (!user) return null;

  const isSelf =
    currentAdminEmail &&
    user.email &&
    currentAdminEmail.toLowerCase() === user.email.toLowerCase();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.firstName.trim()) return setError("First name is required.");
    if (!formData.lastName.trim()) return setError("Last name is required.");
    if (!formData.email.trim()) return setError("Email is required.");

    setLoading(true);
    setError(null);

    try {
      const updated = await updateAdminUser(user.id, {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || null,
        location: formData.location.trim() || null,
        title: formData.title.trim() || null,
        bio: formData.bio.trim() || null,
        userType: formData.userType,
        jobSearchStatus:
          formData.userType === "JOBSEEKER" ? formData.jobSearchStatus : null,
        emailVerified: formData.emailVerified,
        isActive: formData.isActive,
        enabled: formData.enabled,
      });
      onSaved?.(updated);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to update user.");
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
        className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-line bg-surface-bright p-6 sm:p-8 shadow-2xl text-on-surface"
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
          <h2 className="text-2xl font-serif font-normal text-on-surface">Edit User</h2>
          <p className="text-xs text-on-surface-variant mt-1">
            User ID #{user.id} • Joined{" "}
            {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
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
              <label htmlFor="admin-user-firstName" className={LABEL_CLS}>
                First Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="admin-user-firstName"
                name="firstName"
                type="text"
                value={formData.firstName}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
                required
              />
            </div>

            <div>
              <label htmlFor="admin-user-lastName" className={LABEL_CLS}>
                Last Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="admin-user-lastName"
                name="lastName"
                type="text"
                value={formData.lastName}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="admin-user-email" className={LABEL_CLS}>
                Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="admin-user-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
                required
              />
            </div>

            <div>
              <label htmlFor="admin-user-role" className={LABEL_CLS}>
                Role
              </label>
              <select
                id="admin-user-role"
                name="userType"
                value={formData.userType}
                onChange={handleChange}
                disabled={loading || isSelf}
                className={`${INPUT_CLS} ${isSelf ? "bg-surface-variant cursor-not-allowed opacity-70" : ""}`}
              >
                <option value="JOBSEEKER">Job Seeker</option>
                <option value="EMPLOYER">Employer</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="admin-user-phone" className={LABEL_CLS}>
                Phone
              </label>
              <input
                id="admin-user-phone"
                name="phone"
                type="text"
                value={formData.phone}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label htmlFor="admin-user-location" className={LABEL_CLS}>
                Location
              </label>
              <input
                id="admin-user-location"
                name="location"
                type="text"
                value={formData.location}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-user-title" className={LABEL_CLS}>
              Headline / Title
            </label>
            <input
              id="admin-user-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              disabled={loading}
              className={INPUT_CLS}
            />
          </div>

          {formData.userType === "JOBSEEKER" && (
            <div>
              <label htmlFor="admin-user-search-status" className={LABEL_CLS}>
                Job Search Status
              </label>
              <select
                id="admin-user-search-status"
                name="jobSearchStatus"
                value={formData.jobSearchStatus}
                onChange={handleChange}
                disabled={loading}
                className={INPUT_CLS}
              >
                <option value="ACTIVELY_LOOKING">Actively Looking</option>
                <option value="OPEN_TO_OPPORTUNITIES">Open to Opportunities</option>
                <option value="NOT_LOOKING">Not Looking</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="admin-user-bio" className={LABEL_CLS}>
              Bio
            </label>
            <textarea
              id="admin-user-bio"
              name="bio"
              rows={3}
              value={formData.bio}
              onChange={handleChange}
              disabled={loading}
              className={INPUT_CLS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-line cursor-pointer">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                disabled={loading || isSelf}
                className="w-4 h-4 text-indigo-600 rounded border-line bg-surface-bright"
              />
              <span className="text-xs font-medium text-on-surface">Active</span>
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-line cursor-pointer">
              <input
                type="checkbox"
                name="enabled"
                checked={formData.enabled}
                onChange={handleChange}
                disabled={loading || isSelf}
                className="w-4 h-4 text-indigo-600 rounded border-line bg-surface-bright"
              />
              <span className="text-xs font-medium text-on-surface">Enabled</span>
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-line cursor-pointer">
              <input
                type="checkbox"
                name="emailVerified"
                checked={formData.emailVerified}
                onChange={handleChange}
                disabled={loading}
                className="w-4 h-4 text-indigo-600 rounded border-line bg-surface-bright"
              />
              <span className="text-xs font-medium text-on-surface">Email Verified</span>
            </label>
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

export default AdminUserEditModal;
