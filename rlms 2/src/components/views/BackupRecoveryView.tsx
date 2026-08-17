import React, { useState } from 'react';
import {
  Database,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  HardDrive,
  Download,
  Trash2,
  RefreshCw,
  Server,
  FileCheck,
  Lock,
  ArrowUpRight,
  Info,
  Calendar,
  AlertCircle,
  FileText,
  Users,
  BookOpen,
  DollarSign,
  DoorOpen,
  Settings,
  Shield,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { BackupRecord } from '../../types';

export const BackupRecoveryView: React.FC = () => {
  const {
    backups,
    createBackup,
    restoreBackup,
    deleteBackupRecord,
    systemHealthStatus,
    exportDatabaseJSON,
    students,
    books,
    borrowings,
    fines,
    attendanceLogs,
  } = useLibrary();

  const [isBackingUp, setIsBackingUp] = useState(false);
  const [selectedBackupToRestore, setSelectedBackupToRestore] = useState<BackupRecord | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 6000);
  };

  const handleManualBackup = async () => {
    setIsBackingUp(true);
    try {
      const record = await createBackup('MANUAL');
      if (record && record.status === 'SUCCESS') {
        showToast(
          `Backup successful! Recorded snapshot with ${record.totalRecords} records (${record.sizeFormatted}) into Firestore backups.`
        );
      } else {
        showToast(`Backup error: ${record?.errorMessage || 'Failed to complete backup.'}`, 'error');
      }
    } catch (err: any) {
      showToast('Failed to create backup snapshot: ' + (err?.message || 'Database error'), 'error');
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleConfirmRestore = async () => {
    if (!selectedBackupToRestore) return;
    setIsRestoring(true);
    try {
      const res = await restoreBackup(selectedBackupToRestore.id);
      if (res.success) {
        showToast(res.message, 'success');
      } else {
        showToast(res.message, 'error');
      }
    } catch (err: any) {
      showToast('Restoration failed: ' + (err?.message || 'Unknown error'), 'error');
    } finally {
      setIsRestoring(false);
      setSelectedBackupToRestore(null);
    }
  };

  const handleDownloadJSON = () => {
    const jsonStr = exportDatabaseJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RLMS_Full_Database_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported full database JSON snapshot');
  };

  const latestSuccessful = backups.find((b) => b.status === 'SUCCESS');

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-2xl border flex items-center gap-3 text-xs font-bold animate-in fade-in slide-in-from-bottom-4 duration-200 max-w-md ${
            toastMessage.type === 'success'
              ? 'bg-emerald-950 text-emerald-100 border-emerald-700'
              : 'bg-red-950 text-red-100 border-red-700'
          }`}
        >
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Top Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Database className="w-5 h-5 text-[#0B4F8C]" />
            Backup & Data Recovery
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Automated database snapshots, point-in-time recovery, and disaster resilience for the RYSA Community Library System
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleDownloadJSON}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all border border-slate-200"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Export JSON Snapshot</span>
          </button>

          <button
            onClick={handleManualBackup}
            disabled={isBackingUp}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-md transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isBackingUp ? 'animate-spin' : ''}`} />
            <span>{isBackingUp ? 'Backing up...' : 'Backup Now'}</span>
          </button>
        </div>
      </div>

      {/* Status Metrics Banner: Backup Status, Latest Backup, Next Scheduled, and Errors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: System Health & Status */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
              Backup System Status
            </span>
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 ${
                systemHealthStatus.status === 'Healthy'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : systemHealthStatus.status === 'Warning'
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-red-100 text-red-800 border border-red-300'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${
                systemHealthStatus.status === 'Healthy' ? 'bg-emerald-600 animate-pulse' : 'bg-amber-600'
              }`} />
              {systemHealthStatus.status}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 leading-snug">
            {backups.length} stored backup versions
          </p>
        </div>

        {/* Metric 2: Latest Successful Backup */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
              Latest Successful Backup
            </span>
            <Clock className="w-5 h-5 text-[#0B4F8C]" />
          </div>
          <div className="text-sm font-extrabold text-slate-900 truncate">
            {latestSuccessful ? latestSuccessful.createdAt : 'No backup yet'}
          </div>
          <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 leading-snug">
            {latestSuccessful ? `${latestSuccessful.totalRecords} records stored (${latestSuccessful.sizeFormatted})` : 'Awaiting initial snapshot'}
          </p>
        </div>

        {/* Metric 3: Next Scheduled Backup */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
              Next Scheduled Backup
            </span>
            <Calendar className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-sm font-extrabold text-slate-900 truncate">
            {systemHealthStatus.nextScheduledBackup}
          </div>
          <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 leading-snug">
            Automated daily 24-hour backup cycle
          </p>
        </div>

        {/* Metric 4: Backup Errors / Issues */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
              Backup Error Monitor
            </span>
            {systemHealthStatus.hasErrors ? (
              <AlertCircle className="w-5 h-5 text-red-600" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            )}
          </div>
          <div className="text-sm font-extrabold">
            {systemHealthStatus.hasErrors ? (
              <span className="text-red-600">Error Encountered</span>
            ) : (
              <span className="text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> 0 Backup Errors
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 leading-snug truncate">
            {systemHealthStatus.lastError || 'All database operations healthy'}
          </p>
        </div>
      </div>

      {/* Protected Scope Overview Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#0B4F8C]" />
            <h2 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
              Comprehensive Database Protection Scope
            </h2>
          </div>
          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
            Firestore Collection: <code className="text-[#0B4F8C] font-mono">/backups</code>
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Every RLMS backup creates a complete, atomic snapshot of all essential library operations:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 pt-1">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs">
            <Users className="w-4 h-4 text-[#0B4F8C] shrink-0" />
            <div>
              <p className="font-bold text-slate-900">Students & Cards</p>
              <p className="text-[10px] text-slate-500">{(students || []).length} Registered</p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs">
            <BookOpen className="w-4 h-4 text-[#0B4F8C] shrink-0" />
            <div>
              <p className="font-bold text-slate-900">Books & Copies</p>
              <p className="text-[10px] text-slate-500">{(books || []).length} Titles</p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs">
            <FileText className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <p className="font-bold text-slate-900">Borrowings & Loans</p>
              <p className="text-[10px] text-slate-500">{(borrowings || []).length} Active/History</p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs">
            <DoorOpen className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-slate-900">Attendance Logs</p>
              <p className="text-[10px] text-slate-500">{(attendanceLogs || []).length} Check-ins</p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs">
            <DollarSign className="w-4 h-4 text-purple-600 shrink-0" />
            <div>
              <p className="font-bold text-slate-900">Fines & Penalties</p>
              <p className="text-[10px] text-slate-500">{(fines || []).length} Invoices</p>
            </div>
          </div>
        </div>
      </div>

      {/* Backup Snapshots History Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">Backup Snapshot History</h2>
            <p className="text-xs text-slate-500">
              Select any point-in-time backup version to restore full library records.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
              Total Versions: {backups.length}
            </span>
          </div>
        </div>

        {backups.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <HardDrive className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold text-slate-500">No database backup snapshots recorded yet.</p>
            <button
              onClick={handleManualBackup}
              disabled={isBackingUp}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B4F8C] text-white text-xs font-bold shadow-md hover:bg-[#083c6c]"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Create First Backup Snapshot</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px] bg-slate-50">
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Backup Type</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Records & Size</th>
                  <th className="py-3 px-4">Initiated By</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {backups.map((bk) => (
                  <tr key={bk.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-[#0B4F8C] shrink-0" />
                        <span>{bk.createdAt}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          bk.type === 'MANUAL'
                            ? 'bg-blue-100 text-[#0B4F8C] border border-blue-200'
                            : bk.type === 'PRE_RESTORE'
                            ? 'bg-purple-100 text-purple-800 border border-purple-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {bk.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-md text-[10px] ${
                          bk.status === 'SUCCESS'
                            ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                            : 'text-red-700 bg-red-50 border border-red-200'
                        }`}
                      >
                        {bk.status === 'SUCCESS' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <AlertTriangle className="w-3 h-3" />
                        )}
                        {bk.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      <span className="font-bold text-slate-800">{bk.totalRecords} records</span>
                      <span className="text-slate-400 text-[10px] ml-1.5">({bk.sizeFormatted || 'N/A'})</span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">{bk.createdBy}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedBackupToRestore(bk)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-[11px] shadow-xs transition-colors"
                          title="Restore live database to this snapshot"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Restore</span>
                        </button>
                        <button
                          onClick={() => deleteBackupRecord(bk.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                          title="Delete snapshot"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Point-in-Time Restore Confirmation Modal with Automatic Pre-Restore Safety Snapshot Guarantee */}
      {selectedBackupToRestore && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center">
              <RotateCcw className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Confirm Database Restoration</h3>
              <p className="text-xs text-slate-500 mt-1">
                You are about to restore the live RLMS database to the snapshot taken on{' '}
                <span className="font-bold text-slate-800">{selectedBackupToRestore.createdAt}</span>.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                <span>Automatic Pre-Restore Safety Snapshot</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                RLMS will automatically create a fresh <span className="font-bold">PRE_RESTORE</span> backup of your current live database before applying this restore, guaranteeing zero data loss.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 space-y-1 font-mono">
              <p><span className="font-bold">Backup Version ID:</span> {selectedBackupToRestore.id}</p>
              <p><span className="font-bold">Records to Apply:</span> {selectedBackupToRestore.totalRecords}</p>
              <p><span className="font-bold">Original Author:</span> {selectedBackupToRestore.createdBy}</p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedBackupToRestore(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                disabled={isRestoring}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRestore}
                disabled={isRestoring}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold shadow-md transition-all disabled:opacity-50"
              >
                {isRestoring ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Applying Database Restoration...</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-4 h-4" />
                    <span>Proceed with Restoration</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
