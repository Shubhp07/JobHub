import React from 'react';
import { MapPin, Clock, Users, Eye, Edit, Trash2, MoreHorizontal } from 'lucide-react';

const JobCard = ({ job, onEdit, onDelete, onView }) => {
  const getStatusColor = (status) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'active': 
        return 'border border-emerald-200 text-emerald-700 bg-emerald-50';
      case 'paused': 
        return 'border border-amber-200 text-amber-700 bg-amber-50';
      case 'closed': 
      case 'inactive':
        return 'border border-stone-200 text-stone-600 bg-stone-100';
      default: 
        return 'border border-stone-200 text-stone-600 bg-stone-100';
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
    <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 relative group/card overflow-hidden">
      <div className="h-[2px] w-full bg-gradient-to-r from-stone-200 via-indigo-300 to-stone-200 absolute top-0 left-0" />

      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
            <h3 
              className="text-lg font-serif font-normal text-stone-900 group-hover/card:text-indigo-700 cursor-pointer transition-colors truncate" 
              onClick={() => onView(job.id)}
            >
              {job.title}
            </h3>
            <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold tracking-wide ${getStatusColor(job.status)}`}>
              {statusLabel}
            </span>
          </div>

          {job.department && (
            <p className="text-xs font-mono text-stone-500 mb-2">{job.department}</p>
          )}

          <div className="flex items-center gap-4 text-xs text-stone-500 font-sans flex-wrap">
            {job.location && (
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                <span>{job.location}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-stone-400" />
              <span>{job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Recently'}</span>
            </div>
          </div>
        </div>

        {/* Options Menu */}
        <div className="relative group shrink-0">
          <button className="p-1.5 hover:bg-stone-100 rounded-lg transition-colors text-stone-400 hover:text-stone-700">
            <MoreHorizontal className="w-4 h-4" />
          </button>
          <div className="absolute right-0 top-full mt-1 w-36 bg-white rounded-xl shadow-xl border border-stone-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-20 py-1">
            <button 
              onClick={() => onView(job.id)}
              className="flex items-center w-full px-3 py-1.5 text-xs text-stone-700 hover:bg-stone-50 hover:text-stone-900"
            >
              <Eye className="w-3.5 h-3.5 mr-2 text-stone-400" />
              View Details
            </button>
            <button 
              onClick={() => onEdit(job.id)}
              className="flex items-center w-full px-3 py-1.5 text-xs text-stone-700 hover:bg-stone-50 hover:text-stone-900"
            >
              <Edit className="w-3.5 h-3.5 mr-2 text-stone-400" />
              Edit Job
            </button>
            <button 
              onClick={() => onDelete(job.id)}
              className="flex items-center w-full px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
              Delete
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-stone-100 mt-4">
        <div className="text-sm font-serif font-normal text-stone-900">
          {formatSalary()}
        </div>
        <div className="flex items-center gap-1.5 text-xs font-mono font-medium text-stone-500 bg-stone-50 px-2.5 py-1 rounded-full border border-stone-200/60">
          <Users className="w-3.5 h-3.5 text-stone-400" />
          <span>{job.applicationCount || 0} applicants</span>
        </div>
      </div>
    </div>
  );
};

export default JobCard;