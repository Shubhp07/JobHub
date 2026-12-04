import React from 'react';
import { MapPin, Clock, Users, Eye, Edit, Trash2, MoreHorizontal } from 'lucide-react';

const JobCard = ({ job, onEdit, onDelete, onView }) => {
  const getStatusColor = (status) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'active': 
        return 'border border-emerald-200 text-emerald-700 bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:bg-emerald-950/60';
      case 'paused': 
        return 'border border-amber-200 text-amber-700 bg-amber-50 dark:border-amber-800 dark:text-amber-300 dark:bg-amber-950/60';
      case 'closed': 
      case 'inactive':
        return 'border border-line text-on-surface-variant bg-surface-variant';
      default: 
        return 'border border-line text-on-surface-variant bg-surface-variant';
    }
  };

  const statusLabel = job.status 
    ? job.status.charAt(0).toUpperCase() + job.status.slice(1).toLowerCase() 
    : 'Active';

  const formatSalary = () => {
    if (job.salary) return job.salary;
    if (job.salaryMin && job.salaryMax) {
      return `$${job.salaryMin.toLocaleString()} – $${job.salaryMax.toLocaleString()}`;
    }
    if (job.salaryMin) return `From $${job.salaryMin.toLocaleString()}`;
    return 'Competitive compensation';
  };

  return (
    <div className="bg-surface-bright rounded-2xl border border-line p-5 sm:p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 relative group/card overflow-hidden">
      <div className="h-[2px] w-full bg-gradient-to-r from-line via-indigo-400 to-line absolute top-0 left-0" />

      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
            <h3 
              className="text-lg font-serif font-normal text-on-surface group-hover/card:text-indigo-600 dark:group-hover/card:text-indigo-400 cursor-pointer transition-colors truncate" 
              onClick={() => onView(job.id)}
            >
              {job.title}
            </h3>
            <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold tracking-wide ${getStatusColor(job.status)}`}>
              {statusLabel}
            </span>
          </div>

          {job.department && (
            <p className="text-xs font-mono text-on-surface-variant mb-2">{job.department}</p>
          )}

          <div className="flex items-center gap-4 text-xs text-on-surface-variant font-sans flex-wrap">
            {job.location && (
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-on-surface-variant" />
                <span>{job.location}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-on-surface-variant" />
              <span>{job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Recently'}</span>
            </div>
          </div>
        </div>

        {/* Options Menu */}
        <div className="relative group shrink-0">
          <button className="p-1.5 hover:bg-surface-variant rounded-lg transition-colors text-on-surface-variant hover:text-on-surface">
            <MoreHorizontal className="w-4 h-4" />
          </button>
          <div className="absolute right-0 top-full mt-1 w-36 bg-surface-bright rounded-xl shadow-xl border border-line opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-20 py-1">
            <button 
              onClick={() => onView(job.id)}
              className="flex items-center w-full px-3 py-1.5 text-xs text-on-surface-variant hover:bg-surface-variant hover:text-on-surface"
            >
              <Eye className="w-3.5 h-3.5 mr-2 text-on-surface-variant" />
              View Details
            </button>
            <button 
              onClick={() => onEdit(job.id)}
              className="flex items-center w-full px-3 py-1.5 text-xs text-on-surface-variant hover:bg-surface-variant hover:text-on-surface"
            >
              <Edit className="w-3.5 h-3.5 mr-2 text-on-surface-variant" />
              Edit Job
            </button>
            <button 
              onClick={() => onDelete(job.id)}
              className="flex items-center w-full px-3 py-1.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50"
            >
              <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
              Delete
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-line mt-4">
        <div className="text-sm font-serif font-normal text-on-surface">
          {formatSalary()}
        </div>
        <div className="flex items-center gap-1.5 text-xs font-mono font-medium text-on-surface-variant bg-surface-variant/60 px-2.5 py-1 rounded-full border border-line">
          <Users className="w-3.5 h-3.5 text-on-surface-variant" />
          <span>{job.applicationCount || 0} applicants</span>
        </div>
      </div>
    </div>
  );
};

export default JobCard;