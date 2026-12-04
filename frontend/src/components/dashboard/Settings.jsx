import React, { useState } from "react";
import {
  User,
  Bell,
  Shield,
  Eye,
  Download,
  Trash2,
  Save,
  AlertTriangle,
} from "lucide-react";
import { toast } from "react-toastify";
import PageHeader from "../shared/PageHeader";

const INPUT_CLS =
  "w-full px-3.5 py-2.5 text-sm border border-line rounded-xl bg-surface text-on-surface placeholder-on-surface-variant focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all";

const ToggleRow = ({ label, desc, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 p-4 bg-surface border border-line rounded-xl">
    <div>
      <h4 className="text-sm font-semibold text-on-surface">{label}</h4>
      <p className="text-xs text-on-surface-variant mt-0.5">{desc}</p>
    </div>
    <label className="relative inline-flex items-center cursor-pointer shrink-0">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <div className="w-11 h-6 bg-stone-200 dark:bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 dark:after:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
    </label>
  </div>
);

const Settings = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [notifications, setNotifications] = useState({
    emailJobAlerts: true,
    emailApplicationUpdates: true,
    emailMessages: true,
    pushJobAlerts: false,
    pushApplicationUpdates: true,
    pushMessages: true,
  });

  const [privacy, setPrivacy] = useState({
    profileVisibility: "public",
    showSalaryExpectations: true,
    allowRecruiterContact: true,
    showOnlineStatus: true,
  });

  const tabs = [
    { id: "profile", label: "Preferences", icon: User },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "privacy", label: "Privacy", icon: Shield },
    { id: "account", label: "Account", icon: Eye },
  ];

  const handleNotificationChange = (key, value) => {
    setNotifications((prev) => ({ ...prev, [key]: value }));
  };

  const handlePrivacyChange = (key, value) => {
    setPrivacy((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    toast.success("Preferences saved.");
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "profile":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-serif font-normal text-on-surface mb-1">
                Search Preferences
              </h3>
              <p className="text-xs text-on-surface-variant mb-5">
                Tune the roles, work modes, and salary ranges shown to you.
              </p>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Job Search Status
                  </label>
                  <select className={INPUT_CLS}>
                    <option>Actively looking</option>
                    <option>Open to opportunities</option>
                    <option>Not looking</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-2">
                    Preferred Job Types
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      "Full-time",
                      "Part-time",
                      "Contract",
                      "Remote",
                      "Freelance",
                      "Internship",
                    ].map((type) => (
                      <label
                        key={type}
                        className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-line cursor-pointer hover:border-indigo-400 transition-colors"
                      >
                        <input
                          type="checkbox"
                          className="w-4 h-4 text-indigo-600 bg-surface-bright border-line rounded focus:ring-indigo-500"
                          defaultChecked={["Full-time", "Remote"].includes(type)}
                        />
                        <span className="text-xs font-medium text-on-surface">
                          {type}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Salary Expectations (USD / year)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="number"
                      placeholder="Minimum (e.g. 90000)"
                      className={INPUT_CLS}
                    />
                    <input
                      type="number"
                      placeholder="Maximum (e.g. 140000)"
                      className={INPUT_CLS}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "notifications":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-serif font-normal text-on-surface mb-1">
                Email Notifications
              </h3>
              <p className="text-xs text-on-surface-variant mb-4">
                Choose which updates arrive in your inbox.
              </p>
              <div className="space-y-3">
                {[
                  {
                    key: "emailJobAlerts",
                    label: "Role alerts & recommendations",
                    desc: "Get notified when new roles match your profile.",
                  },
                  {
                    key: "emailApplicationUpdates",
                    label: "Application stage updates",
                    desc: "Alerts when employers review or schedule interviews.",
                  },
                  {
                    key: "emailMessages",
                    label: "Messages from recruiters",
                    desc: "Direct replies and interview invitations.",
                  },
                ].map((item) => (
                  <ToggleRow
                    key={item.key}
                    label={item.label}
                    desc={item.desc}
                    checked={notifications[item.key]}
                    onChange={(val) => handleNotificationChange(item.key, val)}
                  />
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-serif font-normal text-on-surface mb-1">
                Push Notifications
              </h3>
              <p className="text-xs text-on-surface-variant mb-4">
                Real-time browser alerts while you work.
              </p>
              <div className="space-y-3">
                {[
                  {
                    key: "pushJobAlerts",
                    label: "New role matches",
                    desc: "Instant alerts for curated openings.",
                  },
                  {
                    key: "pushApplicationUpdates",
                    label: "Application changes",
                    desc: "Notifications when application stages shift.",
                  },
                  {
                    key: "pushMessages",
                    label: "Direct messages",
                    desc: "Real-time notifications for new replies.",
                  },
                ].map((item) => (
                  <ToggleRow
                    key={item.key}
                    label={item.label}
                    desc={item.desc}
                    checked={notifications[item.key]}
                    onChange={(val) => handleNotificationChange(item.key, val)}
                  />
                ))}
              </div>
            </div>
          </div>
        );

      case "privacy":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-serif font-normal text-on-surface mb-1">
                Profile Visibility
              </h3>
              <p className="text-xs text-on-surface-variant mb-4">
                Control how verified employers discover your profile.
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Who can view your profile?
                  </label>
                  <select
                    value={privacy.profileVisibility}
                    onChange={(e) =>
                      handlePrivacyChange("profileVisibility", e.target.value)
                    }
                    className={INPUT_CLS}
                  >
                    <option value="public">Everyone</option>
                    <option value="recruiters">Verified employers only</option>
                    <option value="private">Private (only when applying)</option>
                  </select>
                </div>

                {[
                  {
                    key: "showSalaryExpectations",
                    label: "Show salary expectations",
                    desc: "Display your target compensation range on your profile.",
                  },
                  {
                    key: "allowRecruiterContact",
                    label: "Allow recruiter outreach",
                    desc: "Let hiring teams message you directly about roles.",
                  },
                  {
                    key: "showOnlineStatus",
                    label: "Show active status",
                    desc: "Display when you are online in messaging.",
                  },
                ].map((item) => (
                  <ToggleRow
                    key={item.key}
                    label={item.label}
                    desc={item.desc}
                    checked={privacy[item.key]}
                    onChange={(val) => handlePrivacyChange(item.key, val)}
                  />
                ))}
              </div>
            </div>
          </div>
        );

      case "account":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-serif font-normal text-on-surface mb-1">
                Account Security & Data
              </h3>
              <p className="text-xs text-on-surface-variant mb-4">
                Manage credentials, exports, and account lifecycle.
              </p>
              <div className="space-y-3">
                <div className="p-4 bg-surface border border-line rounded-xl flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-semibold text-on-surface">
                      Password
                    </h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Update your password anytime via email verification.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="px-4 py-2 rounded-full bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shrink-0"
                  >
                    Change Password
                  </button>
                </div>

                <div className="p-4 bg-surface border border-line rounded-xl flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-semibold text-on-surface">
                      Download Your Data
                    </h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Export a copy of your profile and application history.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-bright border border-line hover:bg-surface-variant text-on-surface text-xs font-semibold transition-colors shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </button>
                </div>
              </div>
            </div>

            <div className="border border-rose-200 dark:border-rose-800 rounded-2xl p-5 bg-rose-50/60 dark:bg-rose-950/30">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-rose-900 dark:text-rose-200 mb-1">
                    Delete Account
                  </h4>
                  <p className="text-xs text-rose-700 dark:text-rose-300 mb-4">
                    Once you delete your account, your profile and application
                    history cannot be recovered.
                  </p>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-semibold transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-full bg-surface flex-1">
      <PageHeader
        title="Settings"
        subtitle="Manage your account preferences, notifications, and privacy."
        showSearch={false}
        showViewToggle={false}
      />

      <div className="p-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Navigation */}
          <aside className="lg:col-span-1">
            <div className="bg-surface-bright rounded-2xl border border-line p-3 shadow-sm">
              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const IconComponent = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? "bg-stone-900 dark:bg-indigo-600 text-white shadow-sm"
                          : "text-on-surface-variant hover:text-on-surface hover:bg-surface-variant"
                      }`}
                    >
                      <IconComponent
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? "text-white" : "text-on-surface-variant"
                        }`}
                      />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="bg-surface-bright rounded-2xl border border-line p-6 sm:p-8 shadow-sm">
              {renderTabContent()}

              <div className="mt-8 pt-6 border-t border-line flex justify-end">
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-xs font-semibold transition-all shadow-sm"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
