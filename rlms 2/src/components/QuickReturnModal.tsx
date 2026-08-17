import React, { useState } from 'react';
import { RotateCcw, X, Search, CheckCircle2, AlertTriangle, Printer, DollarSign, Receipt } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { BookCover } from './common/BookCover';
import { BookCondition, Borrowing } from '../types';

export const QuickReturnModal: React.FC = () => {
  const { quickReturnModalOpen, setQuickReturnModalOpen, borrowings, returnBook, settings, payFine } = useLibrary();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBorrowingId, setSelectedBorrowingId] = useState('');
  const [condition, setCondition] = useState<BookCondition>('Good');
  const [result, setResult] = useState<{ success: boolean; message: string; fineAmount?: number } | null>(null);

  if (!quickReturnModalOpen) return null;

  const activeBorrowings = borrowings.filter((b) => b.status === 'Active' || b.status === 'Overdue');

  const filtered = searchQuery
    ? activeBorrowings.filter(
        (b) =>
          b.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.bookIsbn.includes(searchQuery) ||
          b.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.studentAdmissionNo.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : activeBorrowings;

  const selectedBorrowing = activeBorrowings.find((b) => b.id === selectedBorrowingId);

  const handleReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBorrowingId) {
      setResult({ success: false, message: 'Please select an active borrowing transaction to return.' });
      return;
    }

    const res = returnBook(selectedBorrowingId, condition);
    setResult(res);
  };

  const handleClose = () => {
    setQuickReturnModalOpen(false);
    setSelectedBorrowingId('');
    setSearchQuery('');
    setResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-emerald-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/10 text-white">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Book Return & Receiving Terminal</h2>
              <p className="text-xs text-emerald-100">Scan book barcode or search active borrowings</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-emerald-100 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleReturn} className="p-6 overflow-y-auto space-y-6 flex-1">
          {result && (
            <div
              className={`p-4 rounded-2xl flex items-start justify-between gap-3 border ${
                result.success ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <div className="flex items-start gap-3">
                {result.success ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                )}
                <div className="text-xs font-semibold">{result.message}</div>
              </div>
            </div>
          )}

          {/* Search Active Borrowings */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              1. Scan Returned Book or Search Active Loan
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Scan barcode, ISBN, or search student/title..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-600 outline-hidden"
              />
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl">
                  No matching active borrowed books found.
                </div>
              ) : (
                filtered.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBorrowingId(b.id)}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                      selectedBorrowingId === b.id
                        ? 'bg-emerald-50/80 border-emerald-600 ring-2 ring-emerald-600/20'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <BookCover
                        coverUrl={b.bookCover}
                        title={b.bookTitle}
                        className="w-8 h-10 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{b.bookTitle}</p>
                        <p className="text-[10px] text-slate-500">
                          Borrowed by: <span className="font-semibold text-slate-800">{b.studentName}</span> ({b.studentAdmissionNo})
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          b.status === 'Overdue' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        Due: {b.dueDate}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1 font-mono">ISBN: {b.bookIsbn}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Book Condition Assessment */}
          {selectedBorrowing && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                2. Returned Book Physical Condition Assessment
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['New', 'Good', 'Worn', 'Damaged'] as BookCondition[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCondition(c)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                      condition === c
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Footer actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              Daily Overdue Fine Rate: <span className="font-bold text-slate-800">KES {settings.dailyFineRate.toFixed(2)}/day</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={!selectedBorrowingId || result?.success}
                className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md disabled:opacity-50 transition-all flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Process Return</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
