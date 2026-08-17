import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  Search,
  Download,
  Printer,
  Clock,
  UserCheck,
  FileText,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Settings,
  Trash2,
  UserPlus,
  Filter,
  Database,
  Lock,
  RefreshCw,
  Eye,
  Sparkles,
  ShieldCheck,
  BookMarked,
  RotateCcw,
  DoorOpen,
  DollarSign,
  Info,
  X,
  FileCode,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { AuditLog } from '../../types';

export const AuditLogsView: React.FC = () => {
  const { auditLogs, staff, settings } = useLibrary();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('ALL');
  const [inspectLog, setInspectLog] = useState<AuditLog | null>(null);

  // Derive active staff ID set to detect preserved logs from deleted librarians
  const activeStaffIds = useMemo(() => new Set(staff.map((s) => s.id)), [staff]);

  // Metric counts
  const totalLogs = auditLogs.length;

  const securityCriticalLogs = useMemo(() => {
    return auditLogs.filter((l) =>
      [
        'DELETE_LIBRARIAN_ACCOUNT',
        'CREATE_LIBRARIAN_ACCOUNT',
        'SETTINGS_UPDATE',
        'PASSWORD_RESET_REQUEST',
        'PASSWORD_RESET_SUCCESS',
        'DELETE_STAFF',
      ].includes(l.action)
    );
  }, [auditLogs]);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayLogsCount = useMemo(() => {
    return auditLogs.filter((l) => l.timestamp.startsWith(todayStr)).length;
  }, [auditLogs, todayStr]);

  const uniqueOperatorsCount = useMemo(() => {
    return new Set(auditLogs.map((l) => l.userName)).size;
  }, [auditLogs]);

  // Category classifier helper
  const getLogCategory = (action: string) => {
    if (['LIBRARIAN_LOGIN', 'LIBRARIAN_LOGOUT', 'PASSWORD_RESET_REQUEST', 'PASSWORD_RESET_SUCCESS', 'ROLE_VERIFIED'].includes(action)) {
      return 'SECURITY';
    }
    if (['CREATE_LIBRARIAN_ACCOUNT', 'DELETE_LIBRARIAN_ACCOUNT', 'UPDATE_LIBRARIAN_PROFILE', 'ADD_STAFF', 'UPDATE_STAFF', 'DELETE_STAFF'].includes(action)) {
      return 'GOVERNANCE';
    }
    if (action === 'SETTINGS_UPDATE') {
      return 'SETTINGS';
    }
    if (['ISSUE_BOOK', 'RETURN_BOOK', 'RESERVE_BOOK', 'CANCEL_RESERVATION'].includes(action)) {
      return 'CIRCULATION';
    }
    if (['REGISTER_STUDENT', 'UPDATE_STUDENT'].includes(action)) {
      return 'PATRONS';
    }
    if (['ADD_BOOK', 'UPDATE_BOOK', 'DELETE_BOOK', 'ADD_CATEGORY'].includes(action)) {
      return 'CATALOG';
    }
    if (['PAY_FINE', 'ASSESS_FINE'].includes(action)) {
      return 'FINES';
    }
    if (['ATTENDANCE_ENTRY', 'ATTENDANCE_EXIT', 'ATTENDANCE_MANUAL_EXIT'].includes(action)) {
      return 'ATTENDANCE';
    }
    return 'OTHER';
  };

  // Filtered logs calculation
  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      // Category filter
      if (selectedCategory !== 'ALL') {
        const cat = getLogCategory(log.action);
        if (cat !== selectedCategory) return false;
      }

      // Date filter
      if (dateFilter === 'TODAY') {
        if (!log.timestamp.startsWith(todayStr)) return false;
      } else if (dateFilter === 'LAST_7_DAYS') {
        const logDate = new Date(log.timestamp.replace(' ', 'T')).getTime();
        const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        if (logDate < sevenDaysAgo) return false;
      } else if (dateFilter === 'LAST_30_DAYS') {
        const logDate = new Date(log.timestamp.replace(' ', 'T')).getTime();
        const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
        if (logDate < thirtyDaysAgo) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchAction = log.action.toLowerCase().includes(q);
        const matchDetails = log.details.toLowerCase().includes(q);
        const matchUser = log.userName.toLowerCase().includes(q);
        const matchUserId = log.userId.toLowerCase().includes(q);
        const matchIp = (log.ipAddress || '').toLowerCase().includes(q);
        return matchAction || matchDetails || matchUser || matchUserId || matchIp;
      }

      return true;
    });
  }, [auditLogs, selectedCategory, dateFilter, searchQuery, todayStr]);

  // Export handlers
  const exportCSV = () => {
    const headers = ['Log ID', 'Timestamp', 'Librarian Name', 'User ID', 'Role', 'Action', 'Details', 'IP Address'];
    const rows = filteredLogs.map((l) => [
      l.id,
      `"${l.timestamp}"`,
      `"${l.userName.replace(/"/g, '""')}"`,
      `"${l.userId}"`,
      `"${l.userRole}"`,
      `"${l.action}"`,
      `"${l.details.replace(/"/g, '""')}"`,
      `"${l.ipAddress || '127.0.0.1'}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `RLMS_Security_Audit_Logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `RLMS_Audit_Logs_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const printAuditTrail = () => {
    window.print();
  };

  // Helper badge color for Action Code
  const renderActionBadge = (action: string) => {
    if (['DELETE_LIBRARIAN_ACCOUNT', 'DELETE_STAFF', 'DELETE_BOOK', 'DELETE_CATEGORY'].includes(action)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-extrabold text-[10px] border border-rose-200">
          <Trash2 className="w-3 h-3 text-rose-600 shrink-0" />
          <span>{action}</span>
        </span>
      );
    }
    if (['CREATE_LIBRARIAN_ACCOUNT', 'REGISTER_STUDENT', 'ADD_STAFF', 'ADD_BOOK', 'ADD_CATEGORY'].includes(action)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px] border border-emerald-200">
          <UserPlus className="w-3 h-3 text-emerald-600 shrink-0" />
          <span>{action}</span>
        </span>
      );
    }
    if (['PASSWORD_RESET_REQUEST', 'PASSWORD_RESET_SUCCESS', 'ROLE_VERIFIED'].includes(action)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px] border border-amber-200">
          <KeyRound className="w-3 h-3 text-amber-600 shrink-0" />
          <span>{action}</span>
        </span>
      );
    }
    if (action === 'SETTINGS_UPDATE') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 font-extrabold text-[10px] border border-indigo-200">
          <Settings className="w-3 h-3 text-indigo-600 shrink-0" />
          <span>{action}</span>
        </span>
      );
    }
    if (['LIBRARIAN_LOGIN', 'LIBRARIAN_LOGOUT'].includes(action)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-100 text-[#0B4F8C] font-extrabold text-[10px] border border-blue-200">
          <ShieldCheck className="w-3 h-3 text-[#0B4F8C] shrink-0" />
          <span>{action}</span>
        </span>
      );
    }
    if (['ISSUE_BOOK', 'RETURN_BOOK', 'RESERVE_BOOK'].includes(action)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 font-bold text-[10px] border border-sky-200">
          <BookMarked className="w-3 h-3 text-sky-600 shrink-0" />
          <span>{action}</span>
        </span>
      );
    }
    if (['PAY_FINE'].includes(action)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 font-bold text-[10px] border border-purple-200">
          <DollarSign className="w-3 h-3 text-purple-600 shrink-0" />
          <span>{action}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 font-bold text-[10px] border border-slate-200">
        <Clock className="w-3 h-3 text-slate-500 shrink-0" />
        <span>{action}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-700 font-extrabold text-xs mb-2 border border-red-200">
            <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
            <span>CENTRALIZED SECURITY AUDIT LOG SYSTEM</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Database className="w-5 h-5 text-[#0B4F8C]" />
            Security-Sensitive Activity & Compliance Logs
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time, immutable audit records capturing librarian logins, account governance, password resets, and system parameter modifications.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={exportJSON}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold shadow-md transition-all cursor-pointer"
          >
            <FileCode className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={printAuditTrail}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Account Preservation Guarantee Notice */}
      <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/90 flex items-start gap-3 text-amber-900 text-xs leading-relaxed">
        <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-extrabold text-amber-900">
            Immutable Audit Trail Preservation Guarantee
          </p>
          <p className="text-[11px] text-amber-800 font-medium mt-0.5">
            Every security action, librarian authentication event, account creation, and system settings change is logged directly to Firestore with exact timestamps and operator metadata. Audit records are permanently preserved and remain accessible even if a librarian account is subsequently deleted or altered.
          </p>
        </div>
      </div>

      {/* Top Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase">Total Audit Trail Records</p>
            <div className="w-8 h-8 rounded-full bg-blue-50 text-[#0B4F8C] flex items-center justify-center font-bold">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900">{totalLogs}</p>
          <p className="text-[11px] text-slate-500 font-medium">Logged in Cloud Firestore</p>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase">Security Critical Events</p>
            <div className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center font-bold">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-red-600">{securityCriticalLogs.length}</p>
          <p className="text-[11px] text-slate-500 font-medium">Creations, Deletions, Settings & Resets</p>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase">Operators Tracked</p>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900">{uniqueOperatorsCount}</p>
          <p className="text-[11px] text-emerald-700 font-bold">Includes Active & Preserved Accounts</p>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase">Today's Activity</p>
            <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#0B4F8C]">{todayLogsCount}</p>
          <p className="text-[11px] text-slate-500 font-medium">Events logged today ({todayStr})</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by action, details, librarian name, user ID, or IP..."
            className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20 font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-2xl border border-slate-200 shrink-0">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Categories ({auditLogs.length})</option>
              <option value="SECURITY">Security & Auth</option>
              <option value="GOVERNANCE">Account Governance</option>
              <option value="SETTINGS">System Settings</option>
              <option value="CIRCULATION">Circulation Loans</option>
              <option value="PATRONS">Patron Management</option>
              <option value="CATALOG">Catalog & Books</option>
              <option value="FINES">Fine Collections</option>
              <option value="ATTENDANCE">Attendance Scans</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-2xl border border-slate-200 shrink-0">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Time</option>
              <option value="TODAY">Today Only</option>
              <option value="LAST_7_DAYS">Past 7 Days</option>
              <option value="LAST_30_DAYS">Past 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Audit Log Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0B4F8C]" />
            <span className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">
              Audit Event Records ({filteredLogs.length})
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">
            Showing {filteredLogs.length} of {auditLogs.length} entries
          </p>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <ShieldAlert className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-700">No matching audit logs found</p>
            <p className="text-[11px] text-slate-400">
              Try adjusting your search filter or selecting a different action category.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100">
                <tr>
                  <th className="p-3.5 pl-5">Timestamp</th>
                  <th className="p-3.5">Operator / Librarian</th>
                  <th className="p-3.5">Action Code</th>
                  <th className="p-3.5">Event Description & Parameters</th>
                  <th className="p-3.5">Preservation Status</th>
                  <th className="p-3.5 pr-5 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {filteredLogs.map((log) => {
                  const isActiveAccount = activeStaffIds.has(log.userId) || log.userId === 'stf-guest';
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Timestamp */}
                      <td className="p-3.5 pl-5 font-mono text-[11px] text-slate-600 whitespace-nowrap font-medium">
                        {log.timestamp}
                      </td>

                      {/* Operator / Librarian */}
                      <td className="p-3.5 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{log.userName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          ID: {log.userId} • Role: {log.userRole || 'Librarian'}
                        </div>
                      </td>

                      {/* Action Code */}
                      <td className="p-3.5 whitespace-nowrap">{renderActionBadge(log.action)}</td>

                      {/* Event Description */}
                      <td className="p-3.5 text-slate-700 max-w-md font-medium leading-relaxed">
                        {log.details}
                      </td>

                      {/* Preservation Status */}
                      <td className="p-3.5 whitespace-nowrap">
                        {isActiveAccount ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active Account
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 text-[10px] font-extrabold border border-amber-300">
                            <ShieldAlert className="w-3 h-3 text-amber-600" /> Preserved Historical
                          </span>
                        )}
                      </td>

                      {/* Inspect Action */}
                      <td className="p-3.5 pr-5 text-right whitespace-nowrap">
                        <button
                          onClick={() => setInspectLog(log)}
                          className="p-1.5 rounded-xl bg-slate-100 hover:bg-[#0B4F8C] text-slate-600 hover:text-white transition-all cursor-pointer inline-flex items-center gap-1 text-[11px] font-bold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Log Inspection Modal */}
      {inspectLog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-[#0B4F8C] flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">Audit Record Detail</h3>
                  <p className="text-[11px] text-slate-500 font-mono">Log ID: {inspectLog.id}</p>
                </div>
              </div>
              <button
                onClick={() => setInspectLog(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Timestamp</p>
                  <p className="font-mono font-bold text-slate-800">{inspectLog.timestamp}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">IP Address</p>
                  <p className="font-mono font-bold text-slate-800">{inspectLog.ipAddress || '127.0.0.1'}</p>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Librarian Operator</p>
                <p className="font-extrabold text-slate-900 text-sm">{inspectLog.userName}</p>
                <p className="text-[11px] text-slate-500 font-mono">
                  User ID: {inspectLog.userId} | Assigned Role: {inspectLog.userRole || 'Librarian'}
                </p>
                <div className="pt-1">
                  {activeStaffIds.has(inspectLog.userId) || inspectLog.userId === 'stf-guest' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Active Account in Roster
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-800">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-600" /> Account Deleted — Historical Log Preserved
                    </span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Action Code</p>
                {renderActionBadge(inspectLog.action)}
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Detailed Event Parameters</p>
                <div className="p-3 rounded-2xl bg-slate-900 text-slate-100 font-mono text-[11px] leading-relaxed break-words">
                  {inspectLog.details}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setInspectLog(null)}
                className="w-full py-2.5 rounded-2xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white font-extrabold text-xs shadow-md transition-all"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
