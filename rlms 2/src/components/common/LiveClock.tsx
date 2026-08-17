import React, { useState, useEffect } from 'react';
import { Clock, Globe } from 'lucide-react';
import { getLiveNairobiClockString } from '../../utils/dateTime';

interface LiveClockProps {
  compact?: boolean;
  className?: string;
  showTimezoneBadge?: boolean;
}

export const LiveClock: React.FC<LiveClockProps> = ({
  compact = false,
  className = '',
  showTimezoneBadge = true,
}) => {
  const [clockData, setClockData] = useState(() => getLiveNairobiClockString());

  useEffect(() => {
    // Update every second for a real-time live clock
    const timer = setInterval(() => {
      setClockData(getLiveNairobiClockString());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-mono font-bold tracking-tight border border-slate-200 dark:border-slate-700 shadow-2xs ${className}`}
        title="Africa/Nairobi Live Clock (UTC+03:00)"
      >
        <Clock className="w-3.5 h-3.5 text-[#0B4F8C] dark:text-blue-400 shrink-0 animate-pulse" />
        <span>{clockData.timePart}</span>
        {showTimezoneBadge && (
          <span className="text-[9px] font-sans font-bold text-slate-400 dark:text-slate-400 uppercase">
            EAT
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 shadow-2xs ${className}`}
      title="Africa/Nairobi Live Timezone Clock (UTC+03:00)"
    >
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
        <Clock className="w-3.5 h-3.5 text-[#0B4F8C] dark:text-amber-400 shrink-0" />
        <span className="hidden xl:inline">{clockData.datePart}</span>
        <span className="hidden xl:inline text-slate-300 dark:text-slate-600">|</span>
        <span className="font-mono font-bold text-slate-900 dark:text-white">{clockData.timePart}</span>
      </div>

      {showTimezoneBadge && (
        <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0B4F8C]/10 dark:bg-blue-500/20 text-[#0B4F8C] dark:text-blue-300 border border-[#0B4F8C]/20 dark:border-blue-400/30">
          <Globe className="w-2.5 h-2.5" />
          <span>EAT (UTC+3)</span>
        </span>
      )}
    </div>
  );
};
