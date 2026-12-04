import React from "react";

const StatsCard = ({ title, value, change, changeType, icon: Icon, color }) => {
  const getChangeColor = () => {
    switch (changeType) {
      case "increase":
        return "text-emerald-700 border border-emerald-200 bg-emerald-50 dark:text-emerald-300 dark:border-emerald-800 dark:bg-emerald-950/60";
      case "decrease":
        return "text-rose-700 border border-rose-200 bg-rose-50 dark:text-rose-300 dark:border-rose-800 dark:bg-rose-950/60";
      default:
        return "text-on-surface-variant border border-line bg-surface-variant";
    }
  };

  const getIconBg = () => {
    switch (color) {
      case "blue":
        return "bg-indigo-50 text-indigo-600 border border-indigo-100/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/80";
      case "emerald":
        return "bg-emerald-50 text-emerald-600 border border-emerald-100/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80";
      case "orange":
        return "bg-amber-50 text-amber-600 border border-amber-100/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80";
      case "purple":
        return "bg-purple-50 text-purple-600 border border-purple-100/80 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/80";
      default:
        return "bg-surface-variant text-on-surface-variant border border-line";
    }
  };

  const displayValue = value !== undefined && value !== null ? value : 0;

  return (
    <div className="bg-surface-bright p-5 rounded-2xl shadow-sm border border-line hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0 pr-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1 truncate">{title}</p>
          <p className="font-serif text-3xl sm:text-4xl font-normal text-on-surface tabular-nums mb-1">
            {displayValue}
          </p>
          {change ? (
            <div
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${getChangeColor()}`}
            >
              {change}
            </div>
          ) : (
            <span className="text-[11px] text-on-surface-variant font-sans">Live metrics</span>
          )}
        </div>
        <div className={`p-3 rounded-xl shrink-0 ${getIconBg()}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
