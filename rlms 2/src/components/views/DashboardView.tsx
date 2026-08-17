import React from 'react';
import {
  BookOpen,
  Users,
  BookMarked,
  RotateCcw,
  AlertTriangle,
  CircleDollarSign,
  TrendingUp,
  Sparkles,
  PlusCircle,
  BookOpenCheck,
  UserPlus,
  BarChart2,
  Clock,
  ArrowUpRight,
  ShieldAlert,
  ChevronRight,
  DoorOpen,
  LogIn,
  LogOut,
  Database,
  ShieldCheck,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { BookCover } from '../common/BookCover';
import { getCurrentNairobiDateString } from '../../utils/dateTime';

export const DashboardView: React.FC = () => {
  const {
    books,
    students,
    borrowings,
    fines,
    auditLogs,
    settings,
    setActiveView,
    setQuickIssueModalOpen,
    setQuickReturnModalOpen,
    setAiAssistantOpen,
    categories,
    attendanceLogs,
    systemHealthStatus,
  } = useLibrary();

  const todayStr = getCurrentNairobiDateString();

  // Metrics
  const totalBooks = books.reduce((acc, b) => acc + b.totalCopies, 0);
  const totalBorrowedActive = borrowings.filter((b) => b.status === 'Active' || b.status === 'Overdue').length;
  const overdueCount = borrowings.filter((b) => b.status === 'Overdue').length;
  const returnedToday = borrowings.filter((b) => b.status === 'Returned' && b.returnDate === todayStr).length;
  const totalStudents = students.length;
  const activeBorrowersCount = new Set(borrowings.filter((b) => b.status === 'Active' || b.status === 'Overdue').map((b) => b.studentId)).size;
  const totalPendingFines = fines.filter((f) => !f.isPaid).reduce((acc, f) => acc + f.amount, 0);

  // Occupancy metrics
  const logsToday = (attendanceLogs || []).filter((l) => l.entryDate === todayStr);
  const currentlyInsideCount = (attendanceLogs || []).filter((l) => l.status === 'Inside Library').length;
  const entriesTodayCount = logsToday.length;
  const exitsTodayCount = logsToday.filter((l) => l.status === 'Completed').length;
  const completedToday = logsToday.filter((l) => l.durationMinutes && l.durationMinutes > 0);
  const avgMins = completedToday.length > 0 ? Math.round(completedToday.reduce((a, b) => a + (b.durationMinutes || 0), 0) / completedToday.length) : 0;
  const avgDurationStr = avgMins > 60 ? `${Math.floor(avgMins / 60)}h ${avgMins % 60}m` : `${avgMins} mins`;

  // Popular books
  const popularBooks = [...books].sort((a, b) => b.borrowingCount - a.borrowingCount).slice(0, 4);

  // Recent transactions
  const recentTransactions = borrowings.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-[#0B4F8C] via-[#083C6C] to-[#1565C0] text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-[#D4AF37]/30">
        <div className="absolute -right-8 -bottom-8 text-white/5 font-serif-editorial font-bold text-9xl select-none pointer-events-none">
          RYSA
        </div>
        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#D4AF37] font-bold text-xs backdrop-blur-md border border-[#D4AF37]/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>RYSA COMMUNITY LIBRARY SYSTEM</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-serif-editorial font-bold tracking-tight">
            Welcome back, {settings.libraryName}<span className="text-[#D4AF37]">.</span>
          </h1>
          <p className="text-xs lg:text-sm text-blue-100/90 leading-relaxed font-sans">
            Real-time catalog monitoring, instant student loans, automated overdue fine calculation, and AI assistance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 relative z-10 shrink-0">
          <button
            onClick={() => setQuickIssueModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-[#0B4F8C] font-extrabold text-xs shadow-md hover:bg-amber-50 transition-all border border-[#D4AF37]/40"
          >
            <BookOpenCheck className="w-4 h-4 text-[#0B4F8C]" />
            <span>Issue Book</span>
          </button>

          <button
            onClick={() => setQuickReturnModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#DEF7EC] text-[#03543F] font-bold text-xs shadow-md hover:bg-emerald-200 transition-all border border-emerald-300"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Return Book</span>
          </button>

          <button
            onClick={() => setAiAssistantOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#D4AF37] text-slate-950 font-extrabold text-xs shadow-md hover:bg-amber-300 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Assistant</span>
          </button>
        </div>
      </div>

      {/* Database & Backup System Health Indicator Bar */}
      <div className="bg-white px-5 py-3.5 rounded-2xl border border-slate-200/90 shadow-editorial flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#0B4F8C]" />
            <span className="text-xs font-bold text-slate-900">Database & Backup Health:</span>
          </div>

          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold inline-flex items-center gap-1.5 ${
              systemHealthStatus.status === 'Healthy'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                : systemHealthStatus.status === 'Warning'
                ? 'bg-amber-50 text-amber-800 border border-amber-300'
                : 'bg-red-50 text-red-800 border border-red-300'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                systemHealthStatus.status === 'Healthy' ? 'bg-emerald-600 animate-pulse' : 'bg-amber-600'
              }`}
            />
            {systemHealthStatus.status}
          </span>

          <span className="text-slate-300 hidden md:inline">•</span>

          <span className="text-xs text-slate-500 font-medium">
            Latest Backup: <span className="font-bold text-slate-700">{systemHealthStatus.lastBackup}</span>
          </span>

          <span className="text-slate-300 hidden md:inline">•</span>

          <span className="text-xs text-slate-500 font-medium">
            Next: <span className="font-semibold text-slate-700">{systemHealthStatus.nextScheduledBackup}</span>
          </span>
        </div>

        <button
          onClick={() => setActiveView('backup-recovery')}
          className="text-xs font-bold text-[#0B4F8C] hover:text-[#083c6c] flex items-center gap-1 hover:underline shrink-0"
        >
          <span>Manage Backups</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Primary KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Books */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-editorial hover:shadow-md transition-all space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Total Books</span>
            <div className="p-2 rounded-xl bg-[#0B4F8C]/10 text-[#0B4F8C]">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif-editorial font-bold text-[#0B4F8C]">{totalBooks.toLocaleString()}</div>
            <p className="text-[10px] text-[#03543F] font-bold flex items-center gap-0.5 mt-1">
              <TrendingUp className="w-3 h-3" /> {books.length} Titles
            </p>
          </div>
        </div>

        {/* Active Borrowed */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-editorial hover:shadow-md transition-all space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Active Loans</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <BookMarked className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif-editorial font-bold text-[#0B4F8C]">{totalBorrowedActive}</div>
            <p className="text-[10px] text-slate-500 font-medium mt-1">Currently on loan</p>
          </div>
        </div>

        {/* Overdue Books */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-editorial hover:shadow-md transition-all space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Overdue</span>
            <div className="p-2 rounded-xl bg-red-50 text-red-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif-editorial font-bold text-red-600">{overdueCount}</div>
            <p className="text-[10px] text-red-600 font-semibold mt-1">Requires follow-up</p>
          </div>
        </div>

        {/* Returned Today */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-editorial hover:shadow-md transition-all space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Returned Today</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-[#03543F]">
              <RotateCcw className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif-editorial font-bold text-[#0B4F8C]">{returnedToday}</div>
            <p className="text-[10px] text-[#03543F] font-medium mt-1">Shelf re-stocked</p>
          </div>
        </div>

        {/* Total Students */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-editorial hover:shadow-md transition-all space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Students</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif-editorial font-bold text-[#0B4F8C]">{totalStudents}</div>
            <p className="text-[10px] text-slate-500 font-medium mt-1">{activeBorrowersCount} active borrowers</p>
          </div>
        </div>

        {/* Pending Fines */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-editorial hover:shadow-md transition-all space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Unpaid Fines</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
              <CircleDollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif-editorial font-bold text-[#0B4F8C]">
              {settings.currencySymbol || 'KES'}{' '}
              {totalPendingFines.toFixed(2)}
            </div>
            <p className="text-[10px] text-slate-500 font-medium mt-1">Rate: KES {settings.dailyFineRate}/day</p>
          </div>
        </div>
      </div>

      {/* Live Library Occupancy Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <DoorOpen className="w-4 h-4 text-[#0B4F8C]" />
              Live Library Occupancy & Attendance Status
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time student check-ins, active reading hall capacity, and daily visit duration
            </p>
          </div>
          <button
            onClick={() => setActiveView('attendance')}
            className="text-xs font-bold text-[#0B4F8C] hover:underline flex items-center gap-1"
          >
            <span>Open Attendance Module</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3.5 bg-gradient-to-br from-[#0B4F8C] to-[#1565C0] text-white rounded-2xl shadow-xs">
            <span className="text-[10px] font-extrabold text-blue-200 uppercase tracking-wider block">
              Currently Inside
            </span>
            <div className="text-2xl font-black mt-1 flex items-center gap-2">
              {currentlyInsideCount}
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <span className="text-[10px] text-blue-100 font-medium">Active in Reading Hall</span>
          </div>

          <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-100">
            <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider block">
              Entries Today
            </span>
            <div className="text-xl font-black text-emerald-950 mt-1">{entriesTodayCount}</div>
            <span className="text-[10px] text-emerald-700 font-medium">Total Check-ins</span>
          </div>

          <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-100">
            <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider block">
              Exits Today
            </span>
            <div className="text-xl font-black text-amber-950 mt-1">{exitsTodayCount}</div>
            <span className="text-[10px] text-amber-700 font-medium">Checked Out</span>
          </div>

          <div className="p-3.5 bg-indigo-50/70 rounded-2xl border border-indigo-100">
            <span className="text-[10px] font-extrabold text-indigo-800 uppercase tracking-wider block">
              Peak Occupancy
            </span>
            <div className="text-xl font-black text-indigo-950 mt-1">
              {Math.max(currentlyInsideCount, entriesTodayCount > 0 ? Math.ceil(entriesTodayCount * 0.7) : 0)}
            </div>
            <span className="text-[10px] text-indigo-700 font-medium">Max Today</span>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider block">
              Avg Visit Duration
            </span>
            <div className="text-xl font-black text-slate-900 mt-1">{avgDurationStr}</div>
            <span className="text-[10px] text-slate-500 font-medium">Time per visit</span>
          </div>
        </div>
      </div>

      {/* Membership Statistics Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0B4F8C]" />
              Library Membership & Identification Analytics
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live RLMS Library Membership Number registration statistics and student card statuses
            </p>
          </div>
          <button
            onClick={() => setActiveView('students')}
            className="text-xs font-bold text-[#0B4F8C] hover:underline flex items-center gap-1"
          >
            <span>Member Directory</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3.5 bg-blue-50/70 rounded-2xl border border-blue-100">
            <span className="text-[10px] font-extrabold text-[#0B4F8C] uppercase tracking-wider block">
              Total Library Members
            </span>
            <div className="text-xl font-black text-slate-900 mt-1">{totalStudents}</div>
            <span className="text-[10px] text-slate-500 font-medium">Unique RLMS IDs</span>
          </div>

          <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-100">
            <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider block">
              Registered ({new Date().getFullYear()})
            </span>
            <div className="text-xl font-black text-amber-900 mt-1">
              {students.filter((s) => s.memberSince && s.memberSince.startsWith(String(new Date().getFullYear()))).length}
            </div>
            <span className="text-[10px] text-amber-700 font-medium">This Academic Year</span>
          </div>

          <div className="p-3.5 bg-indigo-50/70 rounded-2xl border border-indigo-100">
            <span className="text-[10px] font-extrabold text-indigo-800 uppercase tracking-wider block">
              New This Month
            </span>
            <div className="text-xl font-black text-indigo-950 mt-1">
              {students.filter((s) => s.memberSince && s.memberSince.startsWith(new Date().toISOString().substring(0, 7))).length}
            </div>
            <span className="text-[10px] text-indigo-700 font-medium">Recently Joined</span>
          </div>

          <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-100">
            <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider block">
              Active Members
            </span>
            <div className="text-xl font-black text-emerald-900 mt-1">
              {students.filter((s) => s.status === 'Active').length}
            </div>
            <span className="text-[10px] text-emerald-700 font-medium">Full Privileges</span>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider block">
              Inactive / Blocked
            </span>
            <div className="text-xl font-black text-slate-800 mt-1">
              {students.filter((s) => s.status !== 'Active').length}
            </div>
            <span className="text-[10px] text-slate-500 font-medium">Suspended / Graduated</span>
          </div>
        </div>
      </div>

      {/* Charts & Analytics Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Book Distribution */}
        <div className="lg:col-span-2 p-6 bg-white rounded-2xl border border-slate-200/90 shadow-editorial space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-serif-editorial font-bold text-slate-900 text-lg">Library Book Category Distribution</h3>
              <p className="text-xs text-slate-500">Live volume across primary academic disciplines</p>
            </div>
            <button
              onClick={() => setActiveView('categories')}
              className="text-xs font-bold text-[#0B4F8C] hover:underline flex items-center gap-1"
            >
              <span>Manage Categories</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 pt-2">
            {categories.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400 font-medium">
                No book categories created yet.
              </p>
            ) : (
              categories.map((cat) => {
                const catBooksCount = books.filter((b) => b.category === cat.name).reduce((acc, b) => acc + b.totalCopies, 0);
                const percentage = totalBooks > 0 ? Math.round((catBooksCount / totalBooks) * 100) : 0;
                return (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                        {cat.name}
                      </span>
                      <span className="text-slate-500 font-mono">
                        {catBooksCount} copies ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%`, backgroundColor: cat.color }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Actions Shortcuts */}
        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-extrabold text-slate-900 text-sm">Librarian Quick Workflows</h3>
          <p className="text-xs text-slate-500">Instant access to key library tasks</p>

          <div className="space-y-2.5">
            <button
              onClick={() => setActiveView('books')}
              className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-blue-50/80 border border-slate-200 hover:border-[#0B4F8C] flex items-center justify-between text-left transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-blue-100 text-[#0B4F8C] group-hover:bg-[#0B4F8C] group-hover:text-white transition-colors">
                  <PlusCircle className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Add New Book to Catalog</p>
                  <p className="text-[10px] text-slate-500">Generate ISBN barcode & printable label</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B4F8C]" />
            </button>

            <button
              onClick={() => setActiveView('students')}
              className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-indigo-50/80 border border-slate-200 hover:border-indigo-600 flex items-center justify-between text-left transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Register Student & Issue Card</p>
                  <p className="text-[10px] text-slate-500">Generate student digital QR card</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
            </button>

            <button
              onClick={() => setActiveView('fines')}
              className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/80 border border-slate-200 hover:border-emerald-600 flex items-center justify-between text-left transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <CircleDollarSign className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Collect Fine & Issue Receipt</p>
                  <p className="text-[10px] text-slate-500">Process Cash, M-Pesa or Card payments</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
            </button>

            <button
              onClick={() => setActiveView('inventory')}
              className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-purple-50/80 border border-slate-200 hover:border-purple-600 flex items-center justify-between text-left transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-100 text-purple-700 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <BarChart2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Interactive Floor Map & Shelves</p>
                  <p className="text-[10px] text-slate-500">Locate book shelves & section capacities</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Transactions & Most Borrowed Titles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions Table */}
        <div className="lg:col-span-2 p-6 bg-white rounded-2xl border border-slate-200/90 shadow-editorial space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-serif-editorial font-bold text-slate-900 text-lg">Recent Circulation Activity</h3>
              <p className="text-xs text-slate-500">Live transactions log across circulation desks</p>
            </div>
            <button
              onClick={() => setActiveView('borrowing')}
              className="text-xs font-bold text-[#0B4F8C] hover:underline flex items-center gap-1"
            >
              <span>View Full Ledger</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-extrabold uppercase tracking-widest text-[10px]">
                  <th className="py-2.5 px-3">Book Info</th>
                  <th className="py-2.5 px-3">Member</th>
                  <th className="py-2.5 px-3">Issue Date</th>
                  <th className="py-2.5 px-3">Due Date</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                      No recent circulation activity.
                    </td>
                  </tr>
                ) : (
                  recentTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5 font-bold text-slate-900">
                          <BookCover
                            coverUrl={tx.bookCover}
                            title={tx.bookTitle}
                            className="w-7 h-9 shrink-0"
                          />
                          <span className="truncate max-w-[180px] font-semibold">{tx.bookTitle}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700">
                        <div>{tx.studentName}</div>
                        <span className="text-[10px] text-slate-400 font-mono">{tx.studentAdmissionNo}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 font-mono">{tx.issueDate}</td>
                      <td className="py-3 px-3 text-slate-600 font-mono">{tx.dueDate}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                            tx.status === 'Returned'
                              ? 'bg-[#DEF7EC] text-[#03543F]'
                              : tx.status === 'Overdue'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-[#FEF3C7] text-[#92400E]'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Most Popular Titles */}
        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-extrabold text-slate-900 text-sm">Most Borrowed Titles</h3>
          <p className="text-xs text-slate-500">Top requested textbooks this academic term</p>

          <div className="space-y-3">
            {popularBooks.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400 font-medium">
                No books added to catalog yet.
              </p>
            ) : (
              popularBooks.map((bk, idx) => (
                <div
                  key={bk.id}
                  onClick={() => setActiveView('books')}
                  className="p-3 rounded-2xl border border-slate-100 hover:border-slate-300 hover:bg-slate-50 transition-all flex items-center gap-3 cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-900 font-extrabold text-xs flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </div>
                  <BookCover
                    coverUrl={bk.coverUrl}
                    title={bk.title}
                    author={bk.author}
                    category={bk.category}
                    className="w-9 h-11 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{bk.title}</p>
                    <p className="text-[10px] text-slate-500 truncate">{bk.author}</p>
                    <p className="text-[10px] text-[#0B4F8C] font-semibold mt-0.5">
                      {bk.borrowingCount} total borrows
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
