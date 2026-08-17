import React from 'react';
import { Bell, CheckCircle2, AlertTriangle, Info, Clock } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export const NotificationsView: React.FC = () => {
  const { notifications, markNotificationRead } = useLibrary();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#0B4F8C]" />
            System Notifications & Alerts Center
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Overdue book notices, hold queue readiness, system audit alerts
          </p>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-[#0B4F8C] flex items-center justify-center mx-auto">
            <Bell className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">No Notifications</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              There are no system alerts or notifications at this time.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`p-4 rounded-2xl border transition-all flex items-start gap-4 cursor-pointer ${
              n.isRead
                ? 'bg-white border-slate-200/80 opacity-80'
                : 'bg-blue-50/60 border-blue-200 ring-1 ring-blue-300/30'
            }`}
          >
            <div
              className={`p-2.5 rounded-xl shrink-0 ${
                n.type === 'Warning'
                  ? 'bg-amber-100 text-amber-800'
                  : n.type === 'Success'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {n.type === 'Warning' ? (
                <AlertTriangle className="w-5 h-5" />
              ) : n.type === 'Success' ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <Info className="w-5 h-5" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-slate-900 text-sm">{n.title}</h4>
                <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {n.timestamp}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">{n.message}</p>
            </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
