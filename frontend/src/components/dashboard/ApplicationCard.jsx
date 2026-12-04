import React from 'react';
import { Calendar, Star, MessageCircle, Download, User, MapPin } from 'lucide-react';

const ApplicationCard = ({ application, onStatusChange }) => {
  const getStatusColor = (status) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'new': 
        return 'border border-indigo-200 text-indigo-700 bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 dark:bg-indigo-950/60';
      case 'reviewing': 
        return 'border border-amber-200 text-amber-700 bg-amber-50 dark:border-amber-800 dark:text-amber-300 dark:bg-amber-950/60';
      case 'interviewed': 
        return 'border border-purple-200 text-purple-700 bg-purple-50 dark:border-purple-800 dark:text-purple-300 dark:bg-purple-950/60';
      case 'offered': 
        return 'border border-emerald-200 text-emerald-700 bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:bg-emerald-950/60';
      case 'rejected': 
        return 'border border-rose-200 text-rose-700 bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:bg-rose-950/60';
      default: 
        return 'border border-line text-on-surface-variant bg-surface-variant';
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-3.5 h-3.5 ${i < rating ? 'text-amber-400 fill-amber-400' : 'text-stone-200'}`}
      />
    ));
  };

  const statusLabel = application.status
    ? application.status.charAt(0).toUpperCase() + application.status.slice(1).toLowerCase()
    : 'New';

  return (
    <div className="bg-surface-bright rounded-2xl border border-line p-5 sm:p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-surface-variant border border-line rounded-full flex items-center justify-center shrink-0 overflow-hidden">
          {application.avatar ? (
            <img src={application.avatar} alt={application.candidateName} className="w-12 h-12 rounded-full object-cover" />
          ) : (
            <User className="w-5 h-5 text-on-surface-variant" />
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <h3 className="text-lg font-serif font-normal text-on-surface truncate">{application.candidateName}</h3>
              <p className="text-xs text-on-surface-variant font-sans">{application.candidateEmail}</p>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold tracking-wide ${getStatusColor(application.status)}`}>
              {statusLabel}
            </span>
          </div>

          <div className="mb-3">
            <p className="text-xs font-semibold text-on-surface-variant mb-1">
              Applied for: <span className="font-serif font-normal text-sm text-on-surface">{application.position}</span>
            </p>
            <div className="flex items-center gap-4 text-xs text-on-surface-variant font-sans flex-wrap">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-on-surface-variant" />
                <span>{application.location}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-on-surface-variant" />
                <span>{application.appliedDate}</span>
              </div>
              <div className="font-mono text-[11px] text-on-surface-variant">{application.experience} exp</div>
            </div>
          </div>

          {application.rating > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs text-on-surface-variant font-sans">Rating:</span>
              <div className="flex items-center gap-0.5">
                {renderStars(application.rating)}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-line flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <button className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 dark:hover:bg-indigo-500 rounded-full transition-colors shadow-sm">
                <MessageCircle className="w-3.5 h-3.5" />
                Message
              </button>
              <button className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-on-surface bg-surface-bright border border-line rounded-full hover:bg-surface-variant/70 transition-colors">
                <Download className="w-3.5 h-3.5" />
                Resume
              </button>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-xs text-on-surface-variant font-sans">Stage:</span>
              <select
                value={application.status}
                onChange={(e) => onStatusChange(application.id, e.target.value)}
                className="text-xs font-medium border border-line rounded-full px-3 py-1.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-surface-bright text-on-surface cursor-pointer shadow-sm"
              >
                <option value="new">New</option>
                <option value="reviewing">Reviewing</option>
                <option value="interviewed">Interviewed</option>
                <option value="offered">Offered</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationCard;