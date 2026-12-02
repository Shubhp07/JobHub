import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  Edit,
  Trash2,
  Mail,
  MapPin,
  Briefcase,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { toast } from "react-toastify";
import { getAdminUsers, deleteAdminUser } from "../../api/admin";
import PageHeader from "../shared/PageHeader";
import AdminUserEditModal from "./AdminUserEditModal";

const getRoleBadgeClass = (role) => {
  switch ((role || "").toUpperCase()) {
    case "ADMIN":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "EMPLOYER":
      return "bg-amber-50 text-amber-700 border-amber-200";
    default:
      return "bg-stone-100 text-stone-700 border-stone-200";
  }
};

const AdminUsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [busyUserId, setBusyUserId] = useState(null);

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminUsers({
        keyword: searchTerm,
        userType: roleFilter,
        page: 0,
        size: 100,
      });
      setUsers(data.content || []);
    } catch (err) {
      setError(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [searchTerm, roleFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleDeleteUser = async (user) => {
    const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email;
    if (
      !window.confirm(
        `Are you sure you want to permanently delete "${fullName}" (${user.email})? This will also remove their posted jobs, applications, and messages.`
      )
    ) {
      return;
    }

    try {
      setBusyUserId(user.id);
      await deleteAdminUser(user.id);
      setUsers((prev) => prev.filter((item) => item.id !== user.id));
      toast.success(`Deleted user "${fullName}".`);
    } catch (err) {
      toast.error(err.message || "Failed to delete user.");
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <>
      <div className="min-h-full bg-[#FAF8F5] flex-1">
        <PageHeader
          title="All Users"
          subtitle="View, edit roles and status, or remove user accounts across the platform."
          showSearch={true}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search by name, email, location, or title..."
          showViewToggle={false}
        >
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter users by role"
            className="px-3.5 py-2 text-xs font-medium border border-stone-200 rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white text-stone-700 cursor-pointer shadow-sm"
          >
            <option value="">All Roles</option>
            <option value="JOBSEEKER">Job Seekers</option>
            <option value="EMPLOYER">Employers</option>
            <option value="ADMIN">Admins</option>
          </select>
        </PageHeader>

        <div className="p-8 max-w-7xl mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-mono text-stone-500">
              Showing <span className="font-semibold text-stone-900">{users.length}</span>{" "}
              {users.length === 1 ? "user" : "users"}
            </p>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-stone-200/80 p-6 shadow-sm animate-pulse space-y-3"
                >
                  <div className="h-5 bg-stone-200/80 rounded w-1/3" />
                  <div className="h-3 bg-stone-100 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center shadow-sm">
              <p className="font-serif text-lg text-stone-900 mb-1">Could not load users</p>
              <p className="text-xs text-rose-600 mb-4">{error}</p>
              <button
                type="button"
                onClick={loadUsers}
                className="px-5 py-2 rounded-full bg-stone-900 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
              >
                Try again
              </button>
            </div>
          ) : users.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-12 text-center shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-stone-100 border border-stone-200/80 flex items-center justify-center mx-auto mb-4">
                <Users className="w-5 h-5 text-stone-400" />
              </div>
              <h3 className="text-xl font-serif font-normal text-stone-900 mb-1">
                No users found
              </h3>
              <p className="text-xs text-stone-500">
                Try adjusting your search query or role filter.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {users.map((user) => {
                const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Unnamed User";
                const roleUpper = (user.userType || "JOBSEEKER").toUpperCase();
                const isSelf =
                  currentUser?.email &&
                  user.email &&
                  currentUser.email.toLowerCase() === user.email.toLowerCase();
                const isBusy = busyUserId === user.id;

                return (
                  <div
                    key={user.id}
                    className="bg-white rounded-2xl border border-stone-200/80 p-6 shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h2 className="text-xl font-serif font-normal text-stone-900">
                            {fullName}
                          </h2>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold border ${getRoleBadgeClass(
                              roleUpper
                            )}`}
                          >
                            {roleUpper}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold border ${
                              user.isActive !== false && user.enabled !== false
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}
                          >
                            {user.isActive !== false && user.enabled !== false ? "ACTIVE" : "INACTIVE"}
                          </span>
                          {user.emailVerified && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] bg-stone-50 text-stone-600 border border-stone-200">
                              <ShieldCheck className="w-3 h-3 text-emerald-600" />
                              Verified
                            </span>
                          )}
                          {isSelf && (
                            <span className="px-2 py-0.5 rounded-full font-mono text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200">
                              You
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-stone-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-stone-400" />
                            {user.email}
                          </span>
                          {user.location && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-stone-400" />
                              {user.location}
                            </span>
                          )}
                          {user.title && (
                            <span className="text-stone-600 font-medium">{user.title}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap shrink-0">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-50 border border-stone-200/70 text-[11px] font-mono text-stone-600">
                          <Briefcase className="w-3.5 h-3.5 text-stone-400" />
                          {user.postedJobsCount ?? 0} jobs
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-50 border border-stone-200/70 text-[11px] font-mono text-stone-600">
                          <FileText className="w-3.5 h-3.5 text-stone-400" />
                          {user.applicationsCount ?? 0} apps
                        </span>

                        <button
                          type="button"
                          onClick={() => setEditingUser(user)}
                          disabled={isBusy}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-stone-900 hover:bg-indigo-700 rounded-full transition-colors shadow-sm"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteUser(user)}
                          disabled={isBusy || isSelf}
                          title={isSelf ? "You cannot delete your own account" : "Delete user"}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {editingUser && (
        <AdminUserEditModal
          user={editingUser}
          currentAdminEmail={currentUser?.email}
          onClose={() => setEditingUser(null)}
          onSaved={(updatedUser) => {
            setUsers((prev) =>
              prev.map((item) => (item.id === updatedUser.id ? updatedUser : item))
            );
            toast.success(
              `Updated "${updatedUser.firstName} ${updatedUser.lastName}".`
            );
          }}
        />
      )}
    </>
  );
};

export default AdminUsersManagement;
