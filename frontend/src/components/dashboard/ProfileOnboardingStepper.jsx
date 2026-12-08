import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  User,
  FileText,
  CheckCircle2,
  Plus,
  X,
  Upload,
  MapPin,
  Phone,
  Mail,
  Briefcase,
} from "lucide-react";
import { cn } from "../../lib/utils";

const STEPS = [
  {
    title: "Basic Info",
    description: "Name & contact details",
    icon: User,
  },
  {
    title: "Profile & Skills",
    description: "Title, bio & skills",
    icon: FileText,
  },
  {
    title: "Complete",
    description: "Review and finish",
    icon: CheckCircle2,
  },
];

const INPUT_CLS =
  "w-full px-3.5 py-2.5 text-sm border border-line rounded-xl bg-surface text-on-surface placeholder-on-surface-variant focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all";

export default function ProfileOnboardingStepper({
  profileData,
  setProfileData,
  onSave,
  loading,
  resumeFile,
  setResumeFile,
  resumeUploading,
  resumeError,
  onResumeUpload,
}) {
  const [activeStep, setActiveStep] = useState(0);
  const [skillInput, setSkillInput] = useState("");
  const [stepError, setStepError] = useState("");

  const validateStep = (stepIndex) => {
    if (stepIndex === 0) {
      if (!profileData.firstName?.trim() || !profileData.lastName?.trim()) {
        return "First name and last name are required.";
      }
      if (!profileData.phone?.trim()) {
        return "Phone number is required.";
      }
      if (!profileData.location?.trim()) {
        return "Location is required.";
      }
    }
    if (stepIndex === 1) {
      if (!profileData.title?.trim()) {
        return "Professional title is required.";
      }
      if (!profileData.bio?.trim()) {
        return "Please add a short bio or summary.";
      }
      if (!Array.isArray(profileData.skills) || profileData.skills.length === 0) {
        return "Please add at least one skill.";
      }
    }
    return "";
  };

  const handleNext = () => {
    const err = validateStep(activeStep);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError("");
    if (activeStep < STEPS.length - 1) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setStepError("");
    if (activeStep > 0) {
      setActiveStep((prev) => prev - 1);
    }
  };

  const handleStepClick = (idx) => {
    if (idx <= activeStep) {
      setStepError("");
      setActiveStep(idx);
      return;
    }
    for (let i = activeStep; i < idx; i++) {
      const err = validateStep(i);
      if (err) {
        setStepError(err);
        return;
      }
    }
    setStepError("");
    setActiveStep(idx);
  };

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!profileData.skills.includes(trimmed)) {
      setProfileData((prev) => ({
        ...prev,
        skills: [...prev.skills, trimmed],
      }));
    }
    setSkillInput("");
    setStepError("");
  };

  const handleRemoveSkill = (skillToRemove) => {
    setProfileData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleFinish = async () => {
    const err0 = validateStep(0);
    if (err0) {
      setStepError(err0);
      setActiveStep(0);
      return;
    }
    const err1 = validateStep(1);
    if (err1) {
      setStepError(err1);
      setActiveStep(1);
      return;
    }
    setStepError("");
    await onSave();
  };

  return (
    <div className="w-full max-w-3xl mx-auto p-6 md:p-8 border border-line rounded-2xl bg-surface-bright shadow-sm space-y-8">
      <div className="text-center space-y-1">
        <h2 className="text-xl font-semibold text-on-surface">
          Complete Your Jobseeker Profile
        </h2>
        <p className="text-xs sm:text-sm text-on-surface-variant">
          Finish these 3 quick steps to unlock job applications.
        </p>
      </div>

      {/* Stepper Header */}
      <div className="relative flex items-center justify-between w-full">
        {/* Background Connector Line */}
        <div
          className="absolute h-0.5 bg-line"
          style={{ left: "16.67%", right: "16.67%", top: "18px" }}
        />

        {/* Animated Active/Completed Progress Line */}
        <motion.div
          className="absolute h-0.5 bg-indigo-600 origin-left"
          style={{ left: "16.67%", right: "16.67%", top: "18px" }}
          initial={{ scaleX: 0 }}
          animate={{
            scaleX: activeStep / (STEPS.length - 1),
          }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
        />

        {STEPS.map((step, idx) => {
          const isCompleted = idx < activeStep;
          const isActive = idx === activeStep;
          const Icon = step.icon;
          return (
            <div
              key={step.title}
              className="flex flex-col items-center flex-1 relative group cursor-pointer"
              onClick={() => handleStepClick(idx)}
            >
              {/* Step Icon Box */}
              <motion.div
                className={cn(
                  "w-9 h-9 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors duration-300 shadow-sm relative z-10",
                  isCompleted || isActive
                    ? "bg-indigo-600 text-white rounded-full"
                    : "bg-surface-variant text-on-surface-variant"
                )}
                animate={{
                  scale: isActive ? 1.05 : 1,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" strokeWidth={2.5} />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </motion.div>

              {/* Step Labels */}
              <div className="mt-3 text-center space-y-1 px-2 select-none">
                <p
                  className={cn(
                    "text-sm font-medium transition-colors duration-300",
                    isActive || isCompleted
                      ? "text-on-surface font-semibold"
                      : "text-on-surface-variant"
                  )}
                >
                  {step.title}
                </p>
                <p
                  className={cn(
                    "text-xs transition-colors duration-300 hidden sm:block",
                    isActive || isCompleted
                      ? "text-on-surface-variant"
                      : "text-on-surface-variant/60"
                  )}
                >
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Divider */}
      <hr className="border-line" />

      {stepError && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-4 py-2.5 rounded-xl text-xs font-medium">
          {stepError}
        </div>
      )}

      {/* Stepper Content Area with animations */}
      <div className="min-h-[260px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {activeStep === 0 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={profileData.firstName}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          firstName: e.target.value,
                        }))
                      }
                      placeholder="John"
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={profileData.lastName}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          lastName: e.target.value,
                        }))
                      }
                      placeholder="Doe"
                      className={INPUT_CLS}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profileData.email}
                    disabled
                    className={cn(INPUT_CLS, "opacity-70 cursor-not-allowed")}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      placeholder="+1 (555) 123-4567"
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                      Location *
                    </label>
                    <input
                      type="text"
                      value={profileData.location}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          location: e.target.value,
                        }))
                      }
                      placeholder="San Francisco, CA or Remote"
                      className={INPUT_CLS}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                    Professional Title *
                  </label>
                  <input
                    type="text"
                    value={profileData.title}
                    onChange={(e) =>
                      setProfileData((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="e.g. Full Stack Developer"
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                    Bio / Summary *
                  </label>
                  <textarea
                    rows={3}
                    value={profileData.bio}
                    onChange={(e) =>
                      setProfileData((prev) => ({
                        ...prev,
                        bio: e.target.value,
                      }))
                    }
                    placeholder="Briefly describe your experience, strengths, and the roles you are looking for..."
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                    Skills * (add at least 1)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSkill();
                        }
                      }}
                      placeholder="Type a skill (e.g. React, Java) and press Enter"
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </div>
                  {profileData.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {profileData.skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="hover:text-rose-600 transition-colors"
                            aria-label={`Remove ${skill}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Optional Resume Upload */}
                <div className="pt-2 border-t border-line">
                  <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                    Resume (optional)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                      className="text-xs text-on-surface-variant file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-surface-variant file:text-on-surface hover:file:bg-line cursor-pointer"
                    />
                    {resumeFile && (
                      <button
                        type="button"
                        onClick={onResumeUpload}
                        disabled={resumeUploading}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {resumeUploading ? "Uploading..." : "Upload"}
                      </button>
                    )}
                    {profileData.resumeUrl && (
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                        Resume uploaded
                      </span>
                    )}
                  </div>
                  {resumeError && (
                    <p className="text-xs text-rose-600 mt-1">{resumeError}</p>
                  )}
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="space-y-4">
                <div className="rounded-xl border border-line bg-surface p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-on-surface">
                        {profileData.firstName} {profileData.lastName}
                      </h3>
                      <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1.5 mt-0.5">
                        <Briefcase className="w-3.5 h-3.5" />
                        {profileData.title}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 self-start">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Ready to finish
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-on-surface-variant">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      {profileData.email}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      {profileData.phone}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {profileData.location}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                    {profileData.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {profileData.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-full text-xs font-medium bg-surface-variant text-on-surface"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Stepper Footer Controls */}
      <div className="flex justify-between items-center pt-2 border-t border-line">
        <button
          type="button"
          onClick={handleBack}
          disabled={activeStep === 0 || loading}
          className={cn(
            "px-4 py-2 text-xs font-semibold rounded-full border border-line bg-surface text-on-surface hover:bg-surface-variant transition-colors cursor-pointer",
            "disabled:opacity-50 disabled:pointer-events-none"
          )}
        >
          Back
        </button>

        <div className="flex items-center gap-2">
          {activeStep === STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleFinish}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-sm transition-all cursor-pointer disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5" />
              {loading ? "Saving..." : "Complete Profile"}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-sm transition-all cursor-pointer"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
