import React, { useState } from 'react';
import { RotateCcw, Search, CheckCircle2, QrCode } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { BookCover } from '../common/BookCover';

export const ReturnsView: React.FC = () => {
  const { borrowings, setQuickReturnModalOpen, currentUser } = useLibrary();
  const returnedList = borrowings.filter((b) => b.status === 'Returned');

  const [search, setSearch] = useState('');

  const filtered = returnedList.filter(
    (b) =>
      b.bookTitle.toLowerCase().includes(search.toLowerCase()) ||
      b.studentName.toLowerCase().includes(search.toLowerCase()) ||
      b.studentAdmissionNo.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-emerald-600" />
            Book Returns & Receiving Register
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Historical log of returned physical copies, condition checks, and re-stocking dates
          </p>
        </div>

        <button
          onClick={() => setQuickReturnModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Process New Return</span>
        </button>
      </div>

      {/* Search */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search returned books by title, student name, or admission..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-600 outline-hidden"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px] bg-slate-50">
                <th className="py-3.5 px-4">Book Title</th>
                <th className="py-3.5 px-4">Returned By</th>
                <th className="py-3.5 px-4">Return Date</th>
                <th className="py-3.5 px-4">Due Date</th>
                <th className="py-3.5 px-4">Fine Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 font-medium">
                    <RotateCcw className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    No returned books or receiving records found.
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
                          className="w-8 h-10 shrink-0"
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
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">{tx.returnDate}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">{tx.dueDate}</td>
                    <td className="py-3.5 px-4">
                      {tx.fineAmount > 0 ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          Fine Paid: ${tx.fineAmount.toFixed(2)}
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          No Fine
                        </span>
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
