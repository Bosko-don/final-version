import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  Printer,
  TrendingUp,
  BookOpen,
  Users,
  DollarSign,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Award,
  BookCheck,
  ShieldAlert,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { generateExecutivePDFReport, generateFineSummaryPDFReport } from '../../utils/pdfReportGenerator';

export const ReportsView: React.FC = () => {
  const { books, students, borrowings, fines, settings, setActiveView, auditLogs } = useLibrary();

  const [isExportingFull, setIsExportingFull] = useState(false);
  const [isExportingFines, setIsExportingFines] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'fines' | 'circulation'>('overview');

  const totalBooks = books.reduce((acc, b) => acc + (b.totalCopies || 1), 0);
  const totalBorrowed = borrowings.length;
  const activeLoans = borrowings.filter((b) => b.status === 'Active' || b.status === 'Overdue').length;
  const overdueLoans = borrowings.filter((b) => b.status === 'Overdue').length;
  const returnedLoans = borrowings.filter((b) => b.status === 'Returned').length;

  const totalFinesAssessed = fines.reduce((acc, f) => acc + f.amount, 0);
  const totalFinesCollected = fines.filter((f) => f.isPaid).reduce((acc, f) => acc + f.amount, 0);
  const totalFinesPending = totalFinesAssessed - totalFinesCollected;
  const collectionRate = totalFinesAssessed > 0 ? ((totalFinesCollected / totalFinesAssessed) * 100).toFixed(1) : '100.0';

  const currency = settings.currencySymbol || 'KES';

  const handleExportExecutivePDF = async () => {
    setIsExportingFull(true);
    try {
      setTimeout(() => {
        generateExecutivePDFReport({
          books,
          students,
          borrowings,
          fines,
          settings,
          generatedBy: 'Chief Librarian',
        });
        setIsExportingFull(false);
      }, 300);
    } catch (err) {
      console.error('PDF Generation Error:', err);
      setIsExportingFull(false);
    }
  };

  const handleExportFinePDF = async () => {
    setIsExportingFines(true);
    try {
      setTimeout(() => {
        generateFineSummaryPDFReport({
          fines,
          settings,
          generatedBy: 'Chief Librarian',
        });
        setIsExportingFines(false);
      }, 300);
    } catch (err) {
      console.error('Fine PDF Generation Error:', err);
      setIsExportingFines(false);
    }
  };

  const exportReport = () => {
    window.print();
  };

  const topBooks = [...books].sort((a, b) => (b.borrowingCount || 0) - (a.borrowingCount || 0)).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header Banner & PDF Export Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B4F8C]/10 text-[#0B4F8C] font-bold text-xs mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Executive Analytics & Data Export</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#0B4F8C]" />
            Library Usage Statistics & Financial Reports
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Generate and export official PDF reports for library circulation, patron velocity, and fine revenue audits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportExecutivePDF}
            disabled={isExportingFull}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-bold shadow-md transition-all disabled:opacity-50 cursor-pointer"
            id="export-executive-pdf-btn"
          >
            <Download className="w-4 h-4 text-[#D4AF37]" />
            <span>{isExportingFull ? 'Generating PDF...' : 'Export Full PDF Report'}</span>
          </button>

          <button
            onClick={handleExportFinePDF}
            disabled={isExportingFines}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md transition-all disabled:opacity-50 cursor-pointer"
            id="export-fine-pdf-btn"
          >
            <FileText className="w-4 h-4" />
            <span>{isExportingFines ? 'Generating...' : 'Export Fine Summary PDF'}</span>
          </button>

          <button
            onClick={exportReport}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
            id="print-report-btn"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-[#0B4F8C] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Overview Statistics
        </button>
        <button
          onClick={() => setActiveTab('fines')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'fines'
              ? 'bg-[#0B4F8C] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Fine Revenue Summary ({fines.length})
        </button>
        <button
          onClick={() => setActiveTab('circulation')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'circulation'
              ? 'bg-[#0B4F8C] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Circulation Velocity ({borrowings.length})
        </button>
        <button
          onClick={() => setActiveView('audit')}
          className="px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 flex items-center gap-1.5 ml-auto"
        >
          <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
          <span>Security Audit Logs ({auditLogs.length})</span>
        </button>
      </div>

      {/* Primary Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase">Total Catalog Volume</p>
            <div className="w-8 h-8 rounded-full bg-blue-50 text-[#0B4F8C] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900">{totalBooks} Copies</p>
          <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> {books.length} Unique Active Titles
          </p>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase">Total Loans Issued</p>
            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <BookCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#0B4F8C]">{totalBorrowed} Loans</p>
          <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
            <span>{activeLoans} Active</span>
            <span className="text-rose-600 font-bold">{overdueLoans} Overdue</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase">Patron Engagement</p>
            <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900">{students.length} Members</p>
          <p className="text-[11px] text-indigo-600 font-bold flex items-center gap-1">
            <Award className="w-3.5 h-3.5" /> Active Registered Patrons
          </p>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase">Fines Revenue Collected</p>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-700">
            {currency} {totalFinesCollected.toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
            <span>Rate: <strong className="text-emerald-700">{collectionRate}%</strong></span>
            <span className="text-rose-600 font-bold">Unpaid: {currency} {totalFinesPending.toFixed(2)}</span>
          </p>
        </div>
      </div>

      {/* Main Content Area Based on Active Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly Velocity & Circulation Chart/Grid */}
          <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#0B4F8C]" />
                Monthly Circulation Velocity
              </h3>
              <span className="text-xs font-bold text-slate-400">Total Loans: {borrowings.length}</span>
            </div>

            {borrowings.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl space-y-1">
                <p className="text-xs font-bold text-slate-700">No circulation data available</p>
                <p className="text-[11px] text-slate-400">
                  No borrowing transactions or loan logs exist in the library system yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {Object.entries(
                  borrowings.reduce<Record<string, { total: number; active: number; overdue: number }>>((acc, b) => {
                    const dateKey = b.issueDate ? b.issueDate.substring(0, 7) : 'Unknown';
                    if (!acc[dateKey]) acc[dateKey] = { total: 0, active: 0, overdue: 0 };
                    acc[dateKey].total += 1;
                    if (b.status === 'Active') acc[dateKey].active += 1;
                    if (b.status === 'Overdue') acc[dateKey].overdue += 1;
                    return acc;
                  }, {})
                ).map(([month, stats]: [string, { total: number; active: number; overdue: number }]) => (
                  <div key={month} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-1">
                    <p className="text-xs font-extrabold text-slate-600 uppercase tracking-wider">{month}</p>
                    <p className="text-xl font-black text-[#0B4F8C]">{stats.total} Loans</p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                      <span>{stats.active} Active</span>
                      {stats.overdue > 0 && <span className="text-rose-600 font-bold">{stats.overdue} Overdue</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Circulated Titles List */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#D4AF37]" />
              Top Demanded Book Titles
            </h3>

            {topBooks.length === 0 ? (
              <p className="text-xs text-slate-400">No book data available.</p>
            ) : (
              <div className="space-y-3">
                {topBooks.map((book, idx) => (
                  <div key={book.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-200/60">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#0B4F8C]/10 text-[#0B4F8C] text-xs font-bold flex items-center justify-center shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="truncate">
                        <p className="text-xs font-bold text-slate-800 truncate">{book.title}</p>
                        <p className="text-[10px] text-slate-500 truncate">{book.author}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-blue-100 text-[#0B4F8C] text-[10px] font-extrabold shrink-0">
                      {book.borrowingCount || 0} Loans
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fine Summary & Detailed Audit Table */}
      {activeTab === 'fines' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                Fine Collection & Revenue Audit Log
              </h3>
              <p className="text-xs text-slate-500">
                Detailed audit summary of assigned library penalties, payment receipts, and outstanding dues.
              </p>
            </div>

            <button
              onClick={handleExportFinePDF}
              disabled={isExportingFines}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm transition-all cursor-pointer self-start sm:self-auto"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Download PDF Statement</span>
            </button>
          </div>

          {/* Quick Stats bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-center">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase">Total Assessed Fines</p>
              <p className="text-lg font-black text-slate-900">{currency} {totalFinesAssessed.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase">Total Revenue Collected</p>
              <p className="text-lg font-black text-emerald-700">{currency} {totalFinesCollected.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase">Outstanding Pending Fines</p>
              <p className="text-lg font-black text-rose-600">{currency} {totalFinesPending.toFixed(2)}</p>
            </div>
          </div>

          {fines.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl space-y-1">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">No fines recorded</p>
              <p className="text-[11px] text-slate-400">There are currently no fine penalties recorded in the system.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3 rounded-l-xl">Date Assigned</th>
                    <th className="p-3">Patron Name</th>
                    <th className="p-3">Reason</th>
                    <th className="p-3">Book Title</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 rounded-r-xl">Payment Method</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fines.map((fine) => (
                    <tr key={fine.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3 font-medium text-slate-500">{fine.dateAssigned || 'N/A'}</td>
                      <td className="p-3 font-bold text-slate-900">{fine.studentName}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[10px]">
                          {fine.reason}
                        </span>
                      </td>
                      <td className="p-3 text-slate-700 max-w-xs truncate">{fine.bookTitle}</td>
                      <td className="p-3 font-black text-slate-900">
                        {currency} {fine.amount.toFixed(2)}
                      </td>
                      <td className="p-3">
                        {fine.isPaid ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            <CheckCircle2 className="w-3 h-3" /> Paid
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                            <AlertCircle className="w-3 h-3" /> Unpaid
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-slate-500 font-medium">{fine.paymentMethod || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Circulation History Table */}
      {activeTab === 'circulation' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0B4F8C]" />
                Recent Circulation Transactions
              </h3>
              <p className="text-xs text-slate-500">
                Log of recent book checkouts, active borrowing sessions, and return status.
              </p>
            </div>
          </div>

          {borrowings.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl space-y-1">
              <p className="text-xs font-bold text-slate-700">No circulation history</p>
              <p className="text-[11px] text-slate-400">No book transactions recorded in the library context.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3 rounded-l-xl">Book Title</th>
                    <th className="p-3">Patron Name</th>
                    <th className="p-3">Admission No</th>
                    <th className="p-3">Issue Date</th>
                    <th className="p-3">Due Date</th>
                    <th className="p-3 rounded-r-xl">Loan Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {borrowings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3 font-bold text-slate-900">{b.bookTitle}</td>
                      <td className="p-3 text-slate-800 font-medium">{b.studentName}</td>
                      <td className="p-3 text-slate-500 font-mono text-[11px]">{b.studentAdmissionNo}</td>
                      <td className="p-3 text-slate-500">{b.issueDate}</td>
                      <td className="p-3 text-slate-500">{b.dueDate}</td>
                      <td className="p-3">
                        {b.status === 'Returned' && (
                          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                            Returned
                          </span>
                        )}
                        {b.status === 'Active' && (
                          <span className="px-2.5 py-1 rounded-full bg-blue-100 text-[#0B4F8C] font-bold text-[10px]">
                            Active Loan
                          </span>
                        )}
                        {b.status === 'Overdue' && (
                          <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                            Overdue
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
