import React from 'react';
import { Clock, User, Briefcase, MessageCircle, Eye } from 'lucide-react';

const RecentActivity = ({ activities = [] }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'application': return <User className="w-4 h-4" />;
      case 'message': return <MessageCircle className="w-4 h-4" />;
      case 'view': return <Eye className="w-4 h-4" />;
      case 'interview': return <Briefcase className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'application': return 'bg-indigo-50 text-indigo-600 border border-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/80';
      case 'message': return 'bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80';
      case 'view': return 'bg-purple-50 text-purple-600 border border-purple-100 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/80';
      case 'interview': return 'bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80';
      default: return 'bg-surface-variant text-on-surface-variant border border-line';
    }
  };

  return (
    <div className="bg-surface-bright rounded-2xl border border-line p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-serif font-normal text-on-surface">Recent Activity</h3>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live updates" />
      </div>

      <div className="space-y-4">
        {activities.length > 0 ? (
          activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3 pb-3 border-b border-line last:border-0 last:pb-0">
              <div className={`p-2 rounded-xl shrink-0 flex items-center justify-center ${getActivityColor(activity.type)}`}>
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-on-surface">{activity.title}</p>
                <p className="text-xs text-on-surface-variant mb-1 truncate">{activity.description}</p>
                <div className="flex items-center gap-1 text-[11px] font-mono text-on-surface-variant">
                  <Clock className="w-3 h-3" />
                  {activity.time}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-6 text-on-surface-variant text-xs font-sans">
            No recent activity recorded yet.
          </div>
        )}
      </div>

      <button className="w-full mt-4 pt-3 border-t border-line text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors">
        View all activity →
      </button>
    </div>
  );
};

export default RecentActivity;