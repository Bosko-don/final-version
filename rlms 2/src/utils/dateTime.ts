/**
 * Real-Time Date & Time Utilities for RLMS
 * Configured specifically for the library's authoritative timezone:
 * Africa/Nairobi — Kenya (UTC+03:00 / East Africa Time)
 */

export const RLMS_TIMEZONE = 'Africa/Nairobi';

/**
 * Returns the current year in the Africa/Nairobi timezone.
 */
export function getCurrentNairobiYear(): number {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: RLMS_TIMEZONE,
    year: 'numeric',
  });
  const parts = formatter.formatToParts(new Date());
  const yearPart = parts.find((p) => p.type === 'year');
  return yearPart ? parseInt(yearPart.value, 10) : new Date().getFullYear();
}

/**
 * Returns the current date in YYYY-MM-DD format according to Africa/Nairobi.
 */
export function getCurrentNairobiDateString(dateInput?: Date | string | number): string {
  const target = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(target.getTime())) {
    return new Date().toISOString().split('T')[0];
  }

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: RLMS_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(target);
}

/**
 * Returns the formatted time string (e.g., "08:42:31 PM" or "08:42 PM") in Africa/Nairobi.
 */
export function getCurrentNairobiTimeString(
  dateInput?: Date | string | number,
  includeSeconds = true
): string {
  const target = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(target.getTime())) {
    return '';
  }

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: RLMS_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: includeSeconds ? '2-digit' : undefined,
    hour12: true,
  });
  return formatter.format(target);
}

/**
 * Returns a human-readable date e.g. "17 August 2026" in Africa/Nairobi.
 */
export function formatNairobiDate(
  dateInput?: Date | string | number,
  options?: { shortMonth?: boolean; includeWeekday?: boolean }
): string {
  const target = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(target.getTime())) return '';

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: RLMS_TIMEZONE,
    weekday: options?.includeWeekday ? 'long' : undefined,
    day: 'numeric',
    month: options?.shortMonth ? 'short' : 'long',
    year: 'numeric',
  });
  return formatter.format(target);
}

/**
 * Returns the live clock full header string:
 * e.g., "Monday, 17 August 2026 | 08:42:31 PM"
 */
export function getLiveNairobiClockString(dateInput?: Date): {
  datePart: string;
  timePart: string;
  fullString: string;
  timezoneLabel: string;
} {
  const target = dateInput || new Date();
  const datePart = formatNairobiDate(target, { includeWeekday: true });
  const timePart = getCurrentNairobiTimeString(target, true);

  return {
    datePart,
    timePart,
    fullString: `${datePart} | ${timePart}`,
    timezoneLabel: 'EAT (UTC+03:00)',
  };
}

/**
 * Returns an authoritative timestamp object for new database records.
 */
export function createAuthoritativeTimestamp(customDate?: Date): {
  timestamp: number;
  iso: string;
  dateStr: string;
  timeStr: string;
  year: number;
} {
  const d = customDate || new Date();
  const timestamp = d.getTime();
  const iso = d.toISOString();
  const dateStr = getCurrentNairobiDateString(d);
  const timeStr = getCurrentNairobiTimeString(d, false);
  const year = getCurrentNairobiYear();

  return {
    timestamp,
    iso,
    dateStr,
    timeStr,
    year,
  };
}

/**
 * Computes exact duration between Time In and Time Out for library attendance.
 * Returns both minutes and human-friendly formatted string.
 */
export function calculateVisitDuration(
  entryTimestamp?: number,
  exitTimestamp?: number,
  entryTimeStr?: string,
  exitTimeStr?: string
): { totalMinutes: number; formatted: string } {
  let diffMs = 0;

  if (entryTimestamp && exitTimestamp && exitTimestamp >= entryTimestamp) {
    diffMs = exitTimestamp - entryTimestamp;
  } else if (entryTimeStr && exitTimeStr) {
    // Fallback: parse time strings
    const parseTimeToMinutes = (tStr: string) => {
      const match = tStr.match(/(\d+):(\d+)(?::(\d+))?\s*(AM|PM)?/i);
      if (!match) return 0;
      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const ampm = match[4]?.toUpperCase();
      if (ampm === 'PM' && hours < 12) hours += 12;
      if (ampm === 'AM' && hours === 12) hours = 0;
      return hours * 60 + minutes;
    };
    const inMins = parseTimeToMinutes(entryTimeStr);
    const outMins = parseTimeToMinutes(exitTimeStr);
    diffMs = Math.max(0, outMins - inMins) * 60 * 1000;
  }

  const totalMinutes = Math.max(1, Math.round(diffMs / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  let formatted = '';
  if (hours > 0) {
    formatted = `${hours} hour${hours > 1 ? 's' : ''}${mins > 0 ? ` ${mins} minute${mins !== 1 ? 's' : ''}` : ''}`;
  } else {
    formatted = `${mins} minute${mins !== 1 ? 's' : ''}`;
  }

  return {
    totalMinutes,
    formatted,
  };
}

/**
 * Checks if a given ISO string, date string, or timestamp falls within Today in Africa/Nairobi.
 */
export function isTodayInNairobi(dateInput: string | number | Date): boolean {
  if (!dateInput) return false;
  const targetDateStr = getCurrentNairobiDateString(typeof dateInput === 'string' && dateInput.includes('T') ? new Date(dateInput) : dateInput);
  const todayDateStr = getCurrentNairobiDateString();
  return targetDateStr === todayDateStr;
}

/**
 * Checks if a given record timestamp falls within Yesterday in Africa/Nairobi.
 */
export function isYesterdayInNairobi(dateInput: string | number | Date): boolean {
  if (!dateInput) return false;
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const targetDateStr = getCurrentNairobiDateString(typeof dateInput === 'string' && dateInput.includes('T') ? new Date(dateInput) : dateInput);
  const yesterdayDateStr = getCurrentNairobiDateString(yesterday);
  return targetDateStr === yesterdayDateStr;
}

/**
 * Checks if a record falls within the current month in Africa/Nairobi.
 */
export function isThisMonthInNairobi(dateInput: string | number | Date): boolean {
  if (!dateInput) return false;
  const target = new Date(dateInput);
  if (isNaN(target.getTime())) return false;

  const currentYear = getCurrentNairobiYear();
  const nowFormatter = new Intl.DateTimeFormat('en-US', { timeZone: RLMS_TIMEZONE, month: '2-digit', year: 'numeric' });
  const targetFormatter = new Intl.DateTimeFormat('en-US', { timeZone: RLMS_TIMEZONE, month: '2-digit', year: 'numeric' });

  return nowFormatter.format(new Date()) === targetFormatter.format(target);
}

/**
 * Checks if a record falls within the current year in Africa/Nairobi.
 */
export function isThisYearInNairobi(dateInput: string | number | Date): boolean {
  if (!dateInput) return false;
  const target = new Date(dateInput);
  if (isNaN(target.getTime())) return false;

  const targetFormatter = new Intl.DateTimeFormat('en-US', { timeZone: RLMS_TIMEZONE, year: 'numeric' });
  const targetYear = parseInt(targetFormatter.format(target), 10);
  return targetYear === getCurrentNairobiYear();
}
