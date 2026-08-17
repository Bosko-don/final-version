import React, { useState } from 'react';
import { BookMarked, Search, Filter, BookOpenCheck, RotateCcw, AlertTriangle, Printer, CheckCircle2 } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { BookCover } from '../common/BookCover';

export const BorrowingView: React.FC = () => {
  const { borrowings, setQuickIssueModalOpen, setQuickReturnModalOpen, currentUser } = useLibrary();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filtered = borrowings.filter((b) => {
    const matchesSearch =
      b.bookTitle.toLowerCase().includes(search.toLowerCase()) ||
      b.studentName.toLowerCase().includes(search.toLowerCase()) ||
      b.studentAdmissionNo.toLowerCase().includes(search.toLowerCase()) ||
      b.bookIsbn.includes(search);

    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-[#0B4F8C]" />
            Circulation & Loan Ledger
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track active book loans, return due dates, overdue statuses, and issuing librarians
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setQuickIssueModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-md transition-all"
          >
            <BookOpenCheck className="w-4 h-4" />
            <span>Issue Book</span>
          </button>
          <button
            onClick={() => setQuickReturnModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Process Return</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, book title, ISBN..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-[#0B4F8C] outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          {(['ALL', 'Active', 'Overdue', 'Returned'] as string[]).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === st ? 'bg-[#0B4F8C] text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px] bg-slate-50">
                <th className="py-3.5 px-4">Book Details</th>
                <th className="py-3.5 px-4">Student Borrower</th>
                <th className="py-3.5 px-4">Issue Date</th>
                <th className="py-3.5 px-4">Due Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Issued By</th>
                <th className="py-3.5 px-4 text-right">Fine Accrued</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                    <BookMarked className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    No circulation loans or borrowing records found.
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <BookCover
                        coverUrl={tx.bookCover}
                        title={tx.bookTitle}
                        className="w-8 h-11 shrink-0"
                      />
                      <div>
                        <p className="font-bold text-slate-900">{tx.bookTitle}</p>
                        <p className="text-[10px] text-slate-500 font-mono">ISBN: {tx.bookIsbn}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{tx.studentName}</p>
                    <p className="text-[10px] text-slate-500 font-mono">{tx.studentAdmissionNo}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{tx.issueDate}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{tx.dueDate}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        tx.status === 'Returned'
                          ? 'bg-emerald-100 text-emerald-800'
                          : tx.status === 'Overdue'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 font-medium">{tx.issuedBy}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold">
                    {tx.fineAmount > 0 ? (
                      <span className="text-red-600">KES {tx.fineAmount.toFixed(2)}</span>
                    ) : (
                      <span className="text-slate-400">KES 0.00</span>
                    )}
                  </td>
                </tr>
              ))
            )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
