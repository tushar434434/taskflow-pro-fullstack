import React from 'react';
import { Bell, X, CheckCheck, Clock, CheckCircle2 } from 'lucide-react';

export default function NotificationCenter({
  isOpen,
  onClose,
  notifications,
  activeToasts,
  onDismissToast,
  onSnoozeTask,
  onCompleteFromToast,
  onMarkAllRead,
  onClearAll,
  onEnablePush,
}) {
  return (
    <>
      <div className="fixed bottom-5 right-5 z-50 space-y-2.5 max-w-sm w-full pointer-events-none">
        {activeToasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto bg-slate-900 border border-indigo-500/40 rounded-xl p-4 shadow-2xl shadow-black/60"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold">
                <Bell className="w-4 h-4" />
                <span>Task Reminder</span>
              </div>
              <button
                onClick={() => onDismissToast(toast.id)}
                className="text-slate-500 hover:text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm font-semibold text-slate-100 mt-1">{toast.title}</p>
            <p className="text-xs text-slate-400 mt-0.5">{toast.message}</p>

            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={() => onCompleteFromToast(toast.taskId, toast.id)}
                className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 text-xs font-medium"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Complete
              </button>
              <button
                onClick={() => onSnoozeTask(toast.taskId, toast.id, 10)}
                className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-medium"
              >
                <Clock className="w-3.5 h-3.5" /> Snooze 10m
              </button>
            </div>
          </div>
        ))}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-indigo-400" />
                <h3 className="font-semibold text-slate-100">Notification Center</h3>
              </div>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 py-2.5 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between text-xs">
              <button
                onClick={onEnablePush}
                className="text-indigo-400 hover:underline font-medium"
              >
                Enable Browser Push Alerts
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={onMarkAllRead}
                  className="text-slate-400 hover:text-slate-200 inline-flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark read
                </button>
                <button
                  onClick={onClearAll}
                  className="text-rose-400 hover:text-rose-300"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {notifications.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-12">
                  No notifications yet.
                </p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-xl border text-xs ${
                      n.read
                        ? 'bg-slate-950/40 border-slate-800/70 text-slate-400'
                        : 'bg-slate-800/60 border-indigo-500/30 text-slate-200'
                    }`}
                  >
                    <p className="font-semibold text-sm">{n.title}</p>
                    <p className="mt-0.5 text-slate-400">{n.message}</p>
                    <p className="mt-1.5 text-[10px] text-slate-500">
                      {new Date(n.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
