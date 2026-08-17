import React, { useState, useRef, useEffect } from 'react';
import {
  DoorOpen,
  Search,
  Users,
  Clock,
  CheckCircle2,
  LogOut,
  LogIn,
  AlertTriangle,
  UserCheck,
  TrendingUp,
  BarChart3,
  Calendar,
  Download,
  Printer,
  Sparkles,
  Zap,
  Filter,
  RefreshCw,
  BookOpen,
  X,
  FileSpreadsheet,
  ArrowRight,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useLibrary } from '../../context/LibraryContext';
import { AttendanceLog, Student } from '../../types';
import {
  getCurrentNairobiDateString,
  getCurrentNairobiTimeString,
  formatNairobiDate,
} from '../../utils/dateTime';

export const AttendanceView: React.FC = () => {
  const {
    students,
    attendanceLogs,
    recordAttendanceScan,
    currentUser,
    addAuditLog,
  } = useLibrary();

  const [membershipInput, setMembershipInput] = useState('');
  const [lastFeedback, setLastFeedback] = useState<{
    type: 'entry' | 'exit' | 'error';
    message: string;
    studentName?: string;
    membershipNo?: string;
    admissionNo?: string;
    photo?: string;
    department?: string;
    course?: string;
    time?: string;
    duration?: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'scan' | 'inside' | 'history' | 'analytics'>('scan');

  // Search & Filter state for History
  const [historySearch, setHistorySearch] = useState('');
  const [historyDateFilter, setHistoryDateFilter] = useState<'today' | 'yesterday' | 'week' | 'month' | 'all'>('today');
  const [historyDeptFilter, setHistoryDeptFilter] = useState('all');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [activeTab]);

  // Handle Entry / Exit via Membership Number
  const handleAttendanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!membershipInput.trim()) return;

    const res = recordAttendanceScan(membershipInput);
    if (res.success && res.log) {
      setLastFeedback({
        type: res.type,
        message: res.message,
        studentName: res.log.studentName,
        membershipNo: res.log.membershipNo,
        admissionNo: res.log.admissionNo,
        photo: res.log.passportPhoto,
        department: res.log.department,
        course: res.log.course,
        time: res.type === 'entry' ? res.log.entryTime : res.log.exitTime,
        duration: res.log.durationFormatted,
      });
    } else {
      setLastFeedback({
        type: 'error',
        message: res.message,
      });
    }

    setMembershipInput('');
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  // Helper dates (Africa/Nairobi)
  const todayStr = getCurrentNairobiDateString();
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const yesterdayStr = getCurrentNairobiDateString(yesterday);

  // Calculated Real-Time Metrics
  const currentlyInside = attendanceLogs.filter((l) => l.status === 'Inside Library');
  const logsToday = attendanceLogs.filter((l) => l.entryDate === todayStr);
  const totalEntriesToday = logsToday.length;
  const totalExitsToday = logsToday.filter((l) => l.status === 'Completed').length;

  const completedVisitsToday = logsToday.filter((l) => l.durationMinutes && l.durationMinutes > 0);
  const totalMinutesToday = completedVisitsToday.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
  const avgDurationMinutes = completedVisitsToday.length > 0 ? Math.round(totalMinutesToday / completedVisitsToday.length) : 0;
  
  const avgVisitDurationFormatted =
    avgDurationMinutes > 60
      ? `${Math.floor(avgDurationMinutes / 60)}h ${avgDurationMinutes % 60}m`
      : `${avgDurationMinutes} mins`;

  // Longest Visit Today
  let longestVisitFormatted = 'N/A';
  if (completedVisitsToday.length > 0) {
    const maxLog = [...completedVisitsToday].sort((a, b) => (b.durationMinutes || 0) - (a.durationMinutes || 0))[0];
    longestVisitFormatted = maxLog.durationFormatted || `${maxLog.durationMinutes} mins`;
  }

  // Filtered History
  const filteredHistory = attendanceLogs.filter((log) => {
    const q = historySearch.toLowerCase();
    const matchesSearch =
      log.studentName.toLowerCase().includes(q) ||
      log.membershipNo.toLowerCase().includes(q) ||
      log.admissionNo.toLowerCase().includes(q) ||
      log.department.toLowerCase().includes(q) ||
      log.course.toLowerCase().includes(q);

    let matchesDate = true;
    if (historyDateFilter === 'today') {
      matchesDate = log.entryDate === todayStr;
    } else if (historyDateFilter === 'yesterday') {
      matchesDate = log.entryDate === yesterdayStr;
    } else if (historyDateFilter === 'week') {
      const logTime = new Date(log.entryDate).getTime();
      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      matchesDate = logTime >= weekAgo;
    } else if (historyDateFilter === 'month') {
      const logTime = new Date(log.entryDate).getTime();
      const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
      matchesDate = logTime >= monthAgo;
    }

    const matchesDept = historyDeptFilter === 'all' || log.department === historyDeptFilter;

    return matchesSearch && matchesDate && matchesDept;
  });

  const departmentsList = Array.from(new Set(students.map((s) => s.department)));

  // Analytics Chart Data
  const deptCounts: { [key: string]: number } = {};
  attendanceLogs.forEach((l) => {
    deptCounts[l.department] = (deptCounts[l.department] || 0) + 1;
  });
  const deptChartData = Object.keys(deptCounts).map((dept) => ({
    name: dept.length > 18 ? dept.substring(0, 16) + '...' : dept,
    visits: deptCounts[dept],
  }));

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <DoorOpen className="w-5 h-5 text-[#0B4F8C]" />
            Library Entry & Exit Attendance
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manual membership entry, real-time occupancy tracking, automatic visit duration calculation, and history logs
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200/80 shrink-0 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('scan')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'scan' ? 'bg-[#0B4F8C] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Manual Attendance</span>
          </button>
          <button
            onClick={() => setActiveTab('inside')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'inside' ? 'bg-[#0B4F8C] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Inside Library ({currentlyInside.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'history' ? 'bg-[#0B4F8C] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Attendance Log</span>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'analytics' ? 'bg-[#0B4F8C] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analytics</span>
          </button>
        </div>
      </div>

      {/* Attendance Stats Dashboard Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Currently Inside</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#0B4F8C]">{currentlyInside.length}</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
          <p className="text-[10px] text-slate-500 font-medium">Students active in library</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Entries Today</span>
          <span className="text-2xl font-extrabold text-slate-900">{totalEntriesToday}</span>
          <p className="text-[10px] text-slate-500 font-medium">Recorded check-ins today</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Exits Today</span>
          <span className="text-2xl font-extrabold text-slate-900">{totalExitsToday}</span>
          <p className="text-[10px] text-slate-500 font-medium">Recorded check-outs today</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Average Visit Duration</span>
          <span className="text-2xl font-extrabold text-slate-900">{avgVisitDurationFormatted}</span>
          <p className="text-[10px] text-slate-500 font-medium">Average time per student</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1 col-span-2 md:col-span-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Longest Visit Today</span>
          <span className="text-2xl font-extrabold text-amber-600">{longestVisitFormatted}</span>
          <p className="text-[10px] text-slate-500 font-medium">Single longest visit duration</p>
        </div>
      </div>

      {/* Main Tab Views */}
      {activeTab === 'scan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Manual Entry Form Box */}
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
            <div className="space-y-1">
              <h2 className="text-base font-extrabold text-slate-900">Manual Attendance Terminal</h2>
              <p className="text-xs text-slate-500">
                Enter student Membership Number (e.g. <span className="font-mono font-bold text-slate-800">RLMS/2025/001A</span>) to process entry or exit.
              </p>
            </div>

            <form onSubmit={handleAttendanceSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Enter Library Membership Number *
                </label>
                <div className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={membershipInput}
                    onChange={(e) => setMembershipInput(e.target.value)}
                    placeholder="e.g. RLMS/2025/001A or ADM/2026/102"
                    className="w-full pl-4 pr-12 py-3.5 rounded-2xl border-2 border-[#0B4F8C]/40 text-sm font-mono font-bold text-slate-900 placeholder:text-slate-400 focus:border-[#0B4F8C] focus:ring-4 focus:ring-[#0B4F8C]/10 outline-hidden transition-all shadow-xs"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-2 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-sm transition-all"
                  >
                    Submit
                  </button>
                </div>
              </div>

              {/* Action Suggestion helper */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/60 text-xs text-slate-600 space-y-1">
                <span className="font-bold text-slate-900 block">Attendance Smart Logic:</span>
                <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-500">
                  <li>If student is NOT inside → Records <strong className="text-emerald-700">ENTER LIBRARY</strong></li>
                  <li>If student IS inside → Records <strong className="text-amber-700">RECORD EXIT</strong> & calculates time spent</li>
                </ul>
              </div>
            </form>

            {/* Quick Membership lookup list for librarian convenience */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-500 block">Quick Pick Registered Members:</span>
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {students.slice(0, 5).map((std) => {
                  const memNo = std.membershipNo || std.admissionNo;
                  const isInside = currentlyInside.some((l) => l.studentId === std.id);
                  return (
                    <button
                      key={std.id}
                      onClick={() => setMembershipInput(memNo)}
                      className="w-full p-2 rounded-xl bg-slate-50 hover:bg-blue-50/60 border border-slate-200/60 text-left flex items-center justify-between text-xs transition-colors group"
                    >
                      <div className="truncate pr-2">
                        <span className="font-bold text-slate-900 block truncate">{std.fullName}</span>
                        <span className="font-mono text-[10px] text-slate-500">{memNo} • {std.department}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold shrink-0 ${
                          isInside ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {isInside ? 'Inside (Click Exit)' : 'Outside (Click Entry)'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Feedback & Student Profile Result Display */}
          <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
            {lastFeedback ? (
              <div className="space-y-6">
                {/* Result Status Banner */}
                <div
                  className={`p-4 rounded-2xl border flex items-center gap-3 ${
                    lastFeedback.type === 'entry'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : lastFeedback.type === 'exit'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white font-extrabold ${
                      lastFeedback.type === 'entry'
                        ? 'bg-emerald-600'
                        : lastFeedback.type === 'exit'
                        ? 'bg-amber-600'
                        : 'bg-red-600'
                    }`}
                  >
                    {lastFeedback.type === 'entry' ? (
                      <LogIn className="w-5 h-5" />
                    ) : lastFeedback.type === 'exit' ? (
                      <LogOut className="w-5 h-5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm">
                      {lastFeedback.type === 'entry'
                        ? 'Entry Recorded Successfully'
                        : lastFeedback.type === 'exit'
                        ? 'Exit Recorded Successfully'
                        : 'Attendance Action Error'}
                    </h3>
                    <p className="text-xs font-medium mt-0.5 opacity-90">{lastFeedback.message}</p>
                  </div>
                </div>

                {/* Found Student Profile Card */}
                {lastFeedback.studentName && (
                  <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                    <div className="flex items-center gap-4">
                      {lastFeedback.photo ? (
                        <img
                          src={lastFeedback.photo}
                          alt={lastFeedback.studentName}
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-[#0B4F8C]/20 shadow-xs"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-[#0B4F8C] text-white font-black text-xl flex items-center justify-center border-2 border-white shadow-xs">
                          {lastFeedback.studentName.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h2 className="text-lg font-extrabold text-slate-900">{lastFeedback.studentName}</h2>
                        <div className="flex items-center gap-2 mt-1 font-mono text-xs text-slate-600">
                          <span className="font-bold text-[#0B4F8C]">Mem No: {lastFeedback.membershipNo}</span>
                          <span>•</span>
                          <span>Adm: {lastFeedback.admissionNo}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {lastFeedback.department} • {lastFeedback.course}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200/80 text-xs">
                      <div className="p-3 bg-white rounded-xl border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Current Status</span>
                        <span
                          className={`font-black text-xs ${
                            lastFeedback.type === 'entry' ? 'text-emerald-700' : 'text-slate-700'
                          }`}
                        >
                          {lastFeedback.type === 'entry' ? 'Inside Library' : 'Completed Exit'}
                        </span>
                      </div>

                      <div className="p-3 bg-white rounded-xl border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Timestamp</span>
                        <span className="font-mono font-bold text-slate-900">{lastFeedback.time}</span>
                      </div>

                      {lastFeedback.duration && (
                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 col-span-2 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-amber-800 font-extrabold uppercase block">
                              Total Time Spent in Library
                            </span>
                            <span className="font-extrabold text-sm text-slate-900">{lastFeedback.duration}</span>
                          </div>
                          <Timer className="w-5 h-5 text-amber-600" />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 my-auto space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#0B4F8C] flex items-center justify-center mx-auto border border-blue-100">
                  <UserCheck className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Awaiting Attendance Input</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    Type a student's Library Membership Number on the left to immediately record entry or exit.
                  </p>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>Date: {todayStr}</span>
              <span>Time: {new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* Currently Inside Library Roster */}
      {activeTab === 'inside' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Students Currently Inside Library</h2>
              <p className="text-xs text-slate-500 mt-0.5">Real-time occupancy roster of checked-in members</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
              {currentlyInside.length} Active Inside
            </span>
          </div>

          {currentlyInside.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Users className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500">There are currently no students recorded inside the library.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4 font-bold">Student Name</th>
                    <th className="py-3 px-4 font-bold">Membership No</th>
                    <th className="py-3 px-4 font-bold">Admission No</th>
                    <th className="py-3 px-4 font-bold">Department</th>
                    <th className="py-3 px-4 font-bold">Time In</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                    <th className="py-3 px-4 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {currentlyInside.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-extrabold text-slate-900">{log.studentName}</td>
                      <td className="py-3 px-4 font-mono text-[#0B4F8C] font-bold">{log.membershipNo}</td>
                      <td className="py-3 px-4 font-mono text-slate-600">{log.admissionNo}</td>
                      <td className="py-3 px-4 text-slate-600">{log.department}</td>
                      <td className="py-3 px-4 font-mono text-slate-700">{log.entryTime}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          Inside
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setMembershipInput(log.membershipNo);
                            setActiveTab('scan');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold shadow-xs"
                        >
                          Record Exit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Attendance History Log */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Historical Attendance Directory</h2>
              <p className="text-xs text-slate-500 mt-0.5">Comprehensive audit trail of entry & exit sessions</p>
            </div>

            {/* Filter controls */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Search student or membership no..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-[#0B4F8C]"
                />
              </div>

              <select
                value={historyDateFilter}
                onChange={(e) => setHistoryDateFilter(e.target.value as any)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium"
              >
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="all">All Dates</option>
              </select>

              <select
                value={historyDeptFilter}
                onChange={(e) => setHistoryDeptFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium"
              >
                <option value="all">All Departments</option>
                {departmentsList.map((d, i) => (
                  <option key={i} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Date</th>
                  <th className="py-3 px-4 font-bold">Student Name</th>
                  <th className="py-3 px-4 font-bold">Membership No</th>
                  <th className="py-3 px-4 font-bold">Time In</th>
                  <th className="py-3 px-4 font-bold">Time Out</th>
                  <th className="py-3 px-4 font-bold">Duration</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {filteredHistory.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono text-slate-500">{log.entryDate}</td>
                    <td className="py-3 px-4 font-extrabold text-slate-900">{log.studentName}</td>
                    <td className="py-3 px-4 font-mono text-[#0B4F8C] font-bold">{log.membershipNo}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{log.entryTime}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{log.exitTime || '—'}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{log.durationFormatted || 'Active Session'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          log.status === 'Inside Library'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Attendance by Department</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip />
                  <Bar dataKey="visits" fill="#0B4F8C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Visit Summary & Efficiency</h3>
            <div className="space-y-3 text-xs">
              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-blue-900 block">Total Recorded Attendance Logs</span>
                  <span className="text-2xl font-black text-[#0B4F8C]">{attendanceLogs.length}</span>
                </div>
                <Users className="w-8 h-8 text-[#0B4F8C]" />
              </div>

              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-emerald-900 block">Average Visit Duration</span>
                  <span className="text-2xl font-black text-emerald-700">{avgVisitDurationFormatted}</span>
                </div>
                <Timer className="w-8 h-8 text-emerald-600" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
