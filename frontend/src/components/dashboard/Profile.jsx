import React, { useState, useEffect } from "react";
import {
  Upload,
  Edit,
  Save,
  X,
  Plus,
  Trash2,
  Download,
  ExternalLink,
  FileText,
  Briefcase,
  GraduationCap,
  MapPin,
  Mail,
  Phone,
  Eye,
  CheckCircle2,
  Circle,
  ArrowRight,
} from "lucide-react";
import { toast } from "react-toastify";
import PageHeader from "../shared/PageHeader";
import { useAuth } from "../../context/AuthContext";
import ProfileOnboardingStepper from "./ProfileOnboardingStepper";

const INPUT_CLS =
  "w-full px-3.5 py-2.5 text-sm border border-line rounded-xl bg-surface text-on-surface placeholder-on-surface-variant focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all";

const Profile = ({ onNavigate }) => {
  const { user, updateUser } = useAuth();
  const [profileCompleted, setProfileCompleted] = useState(
    user?.profileCompleted !== false
  );
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [resumeError, setResumeError] = useState("");

  const [showResumeModal, setShowResumeModal] = useState(false);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeModalError, setResumeModalError] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    title: "",
    bio: "",
    skills: [],
    experience: [],
    education: [],
    resumeUrl: "",
    profilePicture: "",
  });

  const openResumeModal = () => {
    setShowResumeModal(true);
    setResumeLoading(true);
    setResumeModalError(false);
  };

  const closeResumeModal = () => {
    setShowResumeModal(false);
    setResumeLoading(false);
    setResumeModalError(false);
  };

  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === "Escape" && showResumeModal) {
        closeResumeModal();
      }
    };
    document.addEventListener("keydown", handleEscKey);
    return () => document.removeEventListener("keydown", handleEscKey);
  }, [showResumeModal]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = { "Content-Type": "application/json" };
        if (token) headers.Authorization = `Bearer ${token}`;
        setLoading(true);

        const res = await fetch("/api/users/profile", {
          credentials: "include",
          headers,
        });

        if (!res.ok) throw new Error("Failed to fetch profile");
        const data = await res.json();

        const isComplete = Boolean(data.profileCompleted);
        setProfileCompleted(isComplete);
        updateUser({ profileCompleted: isComplete });

        setProfileData({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          email: data.email || "",
          phone: data.phone || "",
          location: data.location || "",
          title: data.title || "",
          bio: data.bio || "",
          skills: Array.isArray(data.skills) ? data.skills : [],
          experience: Array.isArray(data.experience) ? data.experience : [],
          education: Array.isArray(data.education) ? data.education : [],
          resumeUrl: data.resumeUrl || "",
          profilePicture: data.profilePicture || "",
        });

        if (!isComplete || !data.firstName || !data.lastName || !data.email || !data.title) {
          setIsEditing(true);
        }
      } catch (err) {
        setError(err.message || "Failed to load profile");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const buildResumeHref = () => {
    if (!profileData?.resumeUrl) return "#";
    return profileData.resumeUrl.includes("/")
      ? profileData.resumeUrl
      : `/api/resumes/${profileData.resumeUrl}`;
  };

  const handleInputChange = (field, value) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSkillAdd = (skill) => {
    if (skill && !profileData.skills.includes(skill)) {
      setProfileData((prev) => ({
        ...prev,
        skills: [...prev.skills, skill],
      }));
    }
  };

  const handleSkillRemove = (skill) => {
    setProfileData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleExperienceAdd = (newExp) => {
    setProfileData((prev) => ({
      ...prev,
      experience: [...prev.experience, newExp],
    }));
  };

  const handleExperienceUpdate = (index, updatedExp) => {
    const updatedExperience = [...profileData.experience];
    updatedExperience[index] = updatedExp;
    setProfileData((prev) => ({ ...prev, experience: updatedExperience }));
  };

  const handleExperienceRemove = (index) => {
    setProfileData((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  };

  const handleEducationAdd = (newEdu) => {
    setProfileData((prev) => ({
      ...prev,
      education: [...prev.education, newEdu],
    }));
  };

  const handleEducationUpdate = (index, updatedEdu) => {
    setProfileData((prev) => {
      const updated = [...prev.education];
      updated[index] = updatedEdu;
      return { ...prev, education: updated };
    });
  };

  const handleEducationRemove = (index) => {
    setProfileData((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");
      const headers = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      if (!profileData.firstName.trim() || !profileData.lastName.trim()) {
        setError("First and Last name are required");
        setLoading(false);
        return;
      }

      const res = await fetch("/api/users/profile", {
        method: "PUT",
        credentials: "include",
        headers,
        body: JSON.stringify(profileData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to save profile");
      }

      const updated = await res.json();
      const isComplete = Boolean(updated.profileCompleted);
      setProfileCompleted(isComplete);
      updateUser({
        profileCompleted: isComplete,
        fullName: `${updated.firstName || ""} ${updated.lastName || ""}`.trim(),
      });

      setIsEditing(false);
      if (isComplete) {
        toast.success("Profile completed! You can now apply to jobs.");
      } else {
        toast.info(
          "Profile saved. Complete all required fields (Phone, Location, Title, Bio, and at least 1 Skill) to apply for jobs."
        );
      }
    } catch (err) {
      setError(err.message);
      toast.error(err.message || "Failed to save profile.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) return setResumeError("Please select a file.");
    setResumeUploading(true);
    setResumeError("");
    try {
      const token = localStorage.getItem("token");
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const formData = new FormData();
      formData.append("file", resumeFile);

      const response = await fetch("/api/users/resume", {
        method: "POST",
        credentials: "include",
        headers,
        body: formData,
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        throw new Error(errText || "Failed to upload resume");
      }
      const result = await response.json();
      const resumeUrl = result.resumeUrl || result;

      setProfileData((prev) => ({ ...prev, resumeUrl }));
      setResumeFile(null);
      toast.success("Resume uploaded.");
    } catch (err) {
      setResumeError(err.message);
      toast.error(err.message || "Failed to upload resume.");
    } finally {
      setResumeUploading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString.trim() === "") return null;
    const date = new Date(`${dateString}-01`);
    if (isNaN(date.getTime())) return null;
    return date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  };

  const formatDateRange = (startDate, endDate) => {
    const start = formatDate(startDate);
    const end = formatDate(endDate) || "Present";
    return start ? `${start} – ${end}` : null;
  };

  const initials = `${profileData.firstName?.[0] || ""}${profileData.lastName?.[0] || ""}`.toUpperCase() || "JH";

  return (
    <div className="min-h-full bg-surface flex-1">
      <PageHeader
        title="My Profile"
        subtitle="Present your background, skills, and resume clearly to verified employers."
        showSearch={false}
        showViewToggle={false}
      >
        {profileCompleted && (
          <div className="flex items-center gap-2 ml-auto">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-on-surface bg-surface-bright border border-line hover:bg-surface-variant rounded-full transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-sm transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-sm transition-all"
              >
                <Edit className="w-3.5 h-3.5" />
                Edit Profile
              </button>
            )}
          </div>
        )}
      </PageHeader>

      <div className="p-8 max-w-5xl mx-auto space-y-6">
        {loading && !profileData.firstName && (
          <div className="bg-surface-bright rounded-2xl border border-line p-8 shadow-sm animate-pulse space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-surface-variant" />
              <div className="space-y-2 flex-1 max-w-xs">
                <div className="h-6 bg-surface-variant rounded w-3/4" />
                <div className="h-4 bg-surface-variant/70 rounded w-1/2" />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-2xl text-xs font-medium">
            {error}
          </div>
        )}

        {!profileCompleted && !loading && (
          <ProfileOnboardingStepper
            profileData={profileData}
            setProfileData={setProfileData}
            onSave={handleSave}
            loading={loading}
            resumeFile={resumeFile}
            setResumeFile={setResumeFile}
            resumeUploading={resumeUploading}
            resumeError={resumeError}
            onResumeUpload={handleResumeUpload}
          />
        )}

        {profileCompleted && onNavigate && (
          <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl px-5 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Your profile is complete and ready for job applications.</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("jobs")}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            >
              Browse Jobs
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {profileCompleted && (
        <>
        {/* Personal Info Card */}
        <section className="bg-surface-bright rounded-2xl border border-line p-6 sm:p-8 shadow-sm relative overflow-hidden">
          <div className="h-[2px] w-full bg-gradient-to-r from-line via-indigo-400 to-line absolute top-0 left-0" />

          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="relative shrink-0">
              {profileData.profilePicture ? (
                <img
                  src={profileData.profilePicture}
                  alt="Profile"
                  className="w-20 h-20 rounded-2xl object-cover border border-line"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-surface-variant border border-line flex items-center justify-center font-serif text-2xl text-on-surface">
                  {initials}
                </div>
              )}
            </div>

            <div className="flex-1 w-full">
              {isEditing ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                        First Name
                      </label>
                      <input
                        type="text"
                        placeholder="First Name"
                        value={profileData.firstName}
                        onChange={(e) =>
                          handleInputChange("firstName", e.target.value)
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                        Last Name
                      </label>
                      <input
                        type="text"
                        placeholder="Last Name"
                        value={profileData.lastName}
                        onChange={(e) =>
                          handleInputChange("lastName", e.target.value)
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                      Headline / Role Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Senior Frontend Engineer"
                      value={profileData.title}
                      onChange={(e) =>
                        handleInputChange("title", e.target.value)
                      }
                      className={INPUT_CLS}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                        Location
                      </label>
                      <input
                        type="text"
                        placeholder="City, Country or Remote"
                        value={profileData.location}
                        onChange={(e) =>
                          handleInputChange("location", e.target.value)
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                        Phone
                      </label>
                      <input
                        type="text"
                        placeholder="+1 (555) 000-0000"
                        value={profileData.phone}
                        onChange={(e) =>
                          handleInputChange("phone", e.target.value)
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                      Summary
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Brief overview of your experience and what you are looking for..."
                      value={profileData.bio}
                      onChange={(e) => handleInputChange("bio", e.target.value)}
                      className={`${INPUT_CLS} resize-none`}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="text-2xl sm:text-3xl font-serif font-normal text-on-surface">
                    {profileData.firstName} {profileData.lastName}
                  </h2>
                  {profileData.title && (
                    <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 mt-1">
                      {profileData.title}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-on-surface-variant mt-3">
                    {profileData.email && (
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-on-surface-variant" />
                        {profileData.email}
                      </span>
                    )}
                    {profileData.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-on-surface-variant" />
                        {profileData.location}
                      </span>
                    )}
                    {profileData.phone && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-on-surface-variant" />
                        {profileData.phone}
                      </span>
                    )}
                  </div>

                  {profileData.bio && (
                    <p className="mt-4 text-sm text-on-surface-variant leading-relaxed max-w-2xl">
                      {profileData.bio}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Resume Section */}
        <section className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-serif font-normal text-on-surface">
                  Resume / CV
                </h3>
                <p className="text-xs text-on-surface-variant">
                  {profileData?.resumeUrl
                    ? "Your resume is attached and ready for applications."
                    : "Upload a PDF or Word document so employers can review your work."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {profileData?.resumeUrl && (
                <button
                  type="button"
                  onClick={openResumeModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-on-surface bg-surface-bright border border-line hover:bg-surface-variant rounded-full transition-colors"
                >
                  <Eye className="w-3.5 h-3.5 text-on-surface-variant" />
                  Preview Resume
                </button>
              )}

              <input
                type="file"
                accept=".pdf,.doc,.docx"
                id="resume-upload"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setResumeFile(e.target.files[0]);
                    setResumeError("");
                  }
                }}
                disabled={resumeUploading}
              />
              <label
                htmlFor="resume-upload"
                className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-on-surface bg-surface border border-line hover:bg-surface-variant rounded-full transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-on-surface-variant" />
                {resumeFile ? resumeFile.name : "Choose File"}
              </label>

              {resumeFile && (
                <button
                  type="button"
                  onClick={handleResumeUpload}
                  disabled={resumeUploading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 rounded-full transition-colors shadow-sm disabled:opacity-60"
                >
                  {resumeUploading ? "Uploading..." : "Upload Resume"}
                </button>
              )}
            </div>
          </div>

          {resumeError && (
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-3">{resumeError}</p>
          )}
        </section>

        {/* Skills Section */}
        <section className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm">
          <h3 className="text-xl font-serif font-normal text-on-surface mb-4">
            Skills & Expertise
          </h3>
          {isEditing ? (
            <SkillsEditor
              skills={profileData.skills}
              onAdd={handleSkillAdd}
              onRemove={handleSkillRemove}
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {profileData.skills.length === 0 ? (
                <p className="text-xs text-on-surface-variant">No skills added yet.</p>
              ) : (
                profileData.skills.map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full text-xs font-mono bg-surface text-on-surface border border-line"
                  >
                    {skill}
                  </span>
                ))
              )}
            </div>
          )}
        </section>

        {/* Experience & Education */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm">
            <div className="flex items-center gap-2.5 mb-4">
              <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-xl font-serif font-normal text-on-surface">
                Experience
              </h3>
            </div>
            {isEditing ? (
              <ExperienceEditor
                experience={profileData.experience}
                onAdd={handleExperienceAdd}
                onUpdate={handleExperienceUpdate}
                onRemove={handleExperienceRemove}
              />
            ) : profileData.experience.length === 0 ? (
              <p className="text-xs text-on-surface-variant">No experience added yet.</p>
            ) : (
              <div className="space-y-4">
                {profileData.experience.map((exp, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-surface border border-line"
                  >
                    <p className="font-serif text-base text-on-surface">
                      {exp.role}
                    </p>
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {exp.company}
                    </p>
                    <p className="text-[11px] font-mono text-on-surface-variant mt-1">
                      {formatDateRange(exp.startDate, exp.endDate) ||
                        "Dates not specified"}
                    </p>
                    {exp.description && (
                      <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
                        {exp.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm">
            <div className="flex items-center gap-2.5 mb-4">
              <GraduationCap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-xl font-serif font-normal text-on-surface">
                Education
              </h3>
            </div>
            {isEditing ? (
              <EducationEditor
                education={profileData.education}
                onAdd={handleEducationAdd}
                onUpdate={handleEducationUpdate}
                onRemove={handleEducationRemove}
              />
            ) : profileData.education.length === 0 ? (
              <p className="text-xs text-on-surface-variant">No education added yet.</p>
            ) : (
              <div className="space-y-4">
                {profileData.education.map((edu, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-surface border border-line"
                  >
                    <p className="font-serif text-base text-on-surface">
                      {edu.degree}
                    </p>
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {edu.school}
                    </p>
                    <p className="text-[11px] font-mono text-on-surface-variant mt-1">
                      {formatDateRange(edu.startDate, edu.endDate) ||
                        "Dates not specified"}
                    </p>
                    {edu.fieldOfStudy && (
                      <p className="text-xs text-on-surface-variant mt-2">
                        {edu.fieldOfStudy}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
        </>
        )}
      </div>

      {/* Resume Preview Modal */}
      {showResumeModal && profileData?.resumeUrl && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/60 backdrop-blur-sm p-4"
          onClick={closeResumeModal}
        >
          <div
            className="bg-surface-bright border border-line rounded-3xl shadow-2xl w-full max-w-4xl p-6 relative h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xl font-serif font-normal text-on-surface">
                {profileData.firstName} {profileData.lastName} — Resume
              </h4>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = buildResumeHref();
                    link.download = `${profileData.firstName}_${profileData.lastName}_Resume.pdf`;
                    link.click();
                  }}
                  className="p-2 text-on-surface-variant hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-surface-variant rounded-full transition-colors"
                  aria-label="Download Resume"
                  title="Download Resume"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => window.open(buildResumeHref(), "_blank")}
                  className="p-2 text-on-surface-variant hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-surface-variant rounded-full transition-colors"
                  aria-label="Open in New Tab"
                  title="Open in New Tab"
                >
                  <ExternalLink className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={closeResumeModal}
                  className="p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-variant rounded-full transition-colors"
                  aria-label="Close Resume Viewer"
                  title="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {resumeLoading && (
              <div className="flex items-center justify-center flex-1">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
              </div>
            )}

            {resumeModalError && (
              <div className="flex flex-col items-center justify-center flex-1 text-on-surface-variant">
                <FileText className="w-10 h-10 text-on-surface-variant mb-3" />
                <p className="font-serif text-lg text-on-surface mb-1">
                  Unable to preview this resume
                </p>
                <p className="text-xs text-on-surface-variant mb-4">
                  The file format may not support inline preview.
                </p>
                <button
                  type="button"
                  onClick={() => window.open(buildResumeHref(), "_blank")}
                  className="px-5 py-2 rounded-full bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
                >
                  Open in New Tab
                </button>
              </div>
            )}

            <iframe
              src={buildResumeHref()}
              title="Resume Preview"
              width="100%"
              height="100%"
              className={`border border-line rounded-2xl flex-1 bg-white ${
                resumeLoading || resumeModalError ? "hidden" : ""
              }`}
              onLoad={() => setResumeLoading(false)}
              onError={() => {
                setResumeLoading(false);
                setResumeModalError(true);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

function SkillsEditor({ skills, onAdd, onRemove }) {
  const [inputValue, setInputValue] = useState("");

  const handleAdd = () => {
    const trimmed = inputValue.trim();
    if (trimmed && !skills.includes(trimmed)) {
      onAdd(trimmed);
      setInputValue("");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex max-w-lg gap-2">
        <input
          type="text"
          placeholder="Add a skill (e.g. TypeScript)"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          className={INPUT_CLS}
        />
        <button
          type="button"
          onClick={handleAdd}
          className="px-4 py-2 bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {skills.map((skill, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-1.5 bg-surface text-on-surface border border-line rounded-full px-3 py-1 text-xs font-mono"
          >
            {skill}
            <button
              type="button"
              onClick={() => onRemove(skill)}
              className="text-on-surface-variant hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
              aria-label={`Remove skill ${skill}`}
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

function ExperienceEditor({ experience, onAdd, onUpdate, onRemove }) {
  const [newExp, setNewExp] = useState({
    company: "",
    role: "",
    startDate: "",
    endDate: "",
    description: "",
  });

  const handleAdd = () => {
    if (!newExp.company.trim() || !newExp.role.trim()) return;
    onAdd(newExp);
    setNewExp({
      company: "",
      role: "",
      startDate: "",
      endDate: "",
      description: "",
    });
  };

  return (
    <div className="space-y-3">
      {experience.map((exp, i) => (
        <div
          key={i}
          className="bg-surface border border-line rounded-xl p-4 space-y-2 relative"
        >
          <button
            type="button"
            onClick={() => onRemove(i)}
            className="absolute top-3 right-3 p-1 text-on-surface-variant hover:text-rose-600 dark:hover:text-rose-400 rounded-full"
            aria-label={`Remove experience at ${exp.company}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <input
            type="text"
            placeholder="Company"
            value={exp.company}
            onChange={(e) => onUpdate(i, { ...exp, company: e.target.value })}
            className={INPUT_CLS}
          />
          <input
            type="text"
            placeholder="Role"
            value={exp.role}
            onChange={(e) => onUpdate(i, { ...exp, role: e.target.value })}
            className={INPUT_CLS}
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="month"
              value={exp.startDate}
              onChange={(e) =>
                onUpdate(i, { ...exp, startDate: e.target.value })
              }
              className={INPUT_CLS}
            />
            <input
              type="month"
              value={exp.endDate}
              onChange={(e) => onUpdate(i, { ...exp, endDate: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <textarea
            rows={2}
            placeholder="Description"
            value={exp.description}
            onChange={(e) =>
              onUpdate(i, { ...exp, description: e.target.value })
            }
            className={`${INPUT_CLS} resize-none`}
          />
        </div>
      ))}

      <div className="border border-dashed border-line rounded-xl p-4 space-y-2 bg-surface/50">
        <p className="text-xs font-semibold text-on-surface">Add Experience</p>
        <input
          type="text"
          placeholder="Company"
          value={newExp.company}
          onChange={(e) =>
            setNewExp((prev) => ({ ...prev, company: e.target.value }))
          }
          className={INPUT_CLS}
        />
        <input
          type="text"
          placeholder="Role"
          value={newExp.role}
          onChange={(e) =>
            setNewExp((prev) => ({ ...prev, role: e.target.value }))
          }
          className={INPUT_CLS}
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="month"
            value={newExp.startDate}
            onChange={(e) =>
              setNewExp((prev) => ({ ...prev, startDate: e.target.value }))
            }
            className={INPUT_CLS}
          />
          <input
            type="month"
            value={newExp.endDate}
            onChange={(e) =>
              setNewExp((prev) => ({ ...prev, endDate: e.target.value }))
            }
            className={INPUT_CLS}
          />
        </div>
        <textarea
          rows={2}
          placeholder="Description"
          value={newExp.description}
          onChange={(e) =>
            setNewExp((prev) => ({ ...prev, description: e.target.value }))
          }
          className={`${INPUT_CLS} resize-none`}
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-xs font-semibold transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Experience
        </button>
      </div>
    </div>
  );
}

function EducationEditor({ education, onAdd, onUpdate, onRemove }) {
  const [newEdu, setNewEdu] = useState({
    school: "",
    degree: "",
    fieldOfStudy: "",
    startDate: "",
    endDate: "",
  });

  const handleAdd = () => {
    if (!newEdu.school.trim() || !newEdu.degree.trim()) return;
    onAdd(newEdu);
    setNewEdu({
      school: "",
      degree: "",
      fieldOfStudy: "",
      startDate: "",
      endDate: "",
    });
  };

  return (
    <div className="space-y-3">
      {education.map((edu, i) => (
        <div
          key={i}
          className="bg-surface border border-line rounded-xl p-4 space-y-2 relative"
        >
          <button
            type="button"
            onClick={() => onRemove(i)}
            className="absolute top-3 right-3 p-1 text-on-surface-variant hover:text-rose-600 dark:hover:text-rose-400 rounded-full"
            aria-label={`Remove education from ${edu.school}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <input
            type="text"
            placeholder="School"
            value={edu.school}
            onChange={(e) => onUpdate(i, { ...edu, school: e.target.value })}
            className={INPUT_CLS}
          />
          <input
            type="text"
            placeholder="Degree"
            value={edu.degree}
            onChange={(e) => onUpdate(i, { ...edu, degree: e.target.value })}
            className={INPUT_CLS}
          />
          <input
            type="text"
            placeholder="Field of Study"
            value={edu.fieldOfStudy}
            onChange={(e) =>
              onUpdate(i, { ...edu, fieldOfStudy: e.target.value })
            }
            className={INPUT_CLS}
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="month"
              value={edu.startDate}
              onChange={(e) =>
                onUpdate(i, { ...edu, startDate: e.target.value })
              }
              className={INPUT_CLS}
            />
            <input
              type="month"
              value={edu.endDate}
              onChange={(e) => onUpdate(i, { ...edu, endDate: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
        </div>
      ))}

      <div className="border border-dashed border-line rounded-xl p-4 space-y-2 bg-surface/50">
        <p className="text-xs font-semibold text-on-surface">Add Education</p>
        <input
          type="text"
          placeholder="School"
          value={newEdu.school}
          onChange={(e) =>
            setNewEdu((prev) => ({ ...prev, school: e.target.value }))
          }
          className={INPUT_CLS}
        />
        <input
          type="text"
          placeholder="Degree"
          value={newEdu.degree}
          onChange={(e) =>
            setNewEdu((prev) => ({ ...prev, degree: e.target.value }))
          }
          className={INPUT_CLS}
        />
        <input
          type="text"
          placeholder="Field of Study"
          value={newEdu.fieldOfStudy}
          onChange={(e) =>
            setNewEdu((prev) => ({ ...prev, fieldOfStudy: e.target.value }))
          }
          className={INPUT_CLS}
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="month"
            value={newEdu.startDate}
            onChange={(e) =>
              setNewEdu((prev) => ({ ...prev, startDate: e.target.value }))
            }
            className={INPUT_CLS}
          />
          <input
            type="month"
            value={newEdu.endDate}
            onChange={(e) =>
              setNewEdu((prev) => ({ ...prev, endDate: e.target.value }))
            }
            className={INPUT_CLS}
          />
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-xs font-semibold transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Education
        </button>
      </div>
    </div>
  );
}

export default Profile;
