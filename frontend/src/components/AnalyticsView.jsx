import React from 'react';
import { PRIORITIES } from '../constants/initialData';
import { isOverdue } from '../utils/dateUtils';

export default function AnalyticsView({ tasks }) {
  const activeTasks = tasks.filter((t) => !t.deletedAt);
  const completedCount = activeTasks.filter((t) => t.completed).length;
  const overdueCount = activeTasks.filter((t) => isOverdue(t)).length;
  const completionRate =
    activeTasks.length > 0 ? Math.round((completedCount / activeTasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400">Completion Rate</p>
          <p className="text-3xl font-bold text-emerald-400 mt-1">{completionRate}%</p>
          <p className="text-xs text-slate-500 mt-1">
            {completedCount} of {activeTasks.length} active tasks completed
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400">Remaining Tasks</p>
          <p className="text-3xl font-bold text-indigo-400 mt-1">
            {activeTasks.length - completedCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Across all project lists</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400">Overdue Tasks</p>
          <p className="text-3xl font-bold text-rose-400 mt-1">{overdueCount}</p>
          <p className="text-xs text-slate-500 mt-1">Require immediate attention</p>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-sm font-semibold text-slate-200">Workload by Priority</h3>
        {Object.entries(PRIORITIES).map(([key, cfg]) => {
          const count = activeTasks.filter((t) => t.priority === key).length;
          const pct = activeTasks.length ? Math.round((count / activeTasks.length) * 100) : 0;
          return (
            <div key={key} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">{cfg.label}</span>
                <span className="text-slate-400">
                  {count} tasks ({pct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full ${cfg.dot} transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
