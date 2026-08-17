import React, { useState } from 'react';
import { BookOpenCheck, X, Search, CheckCircle2, AlertTriangle, User, Calendar, QrCode } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { BookCover } from './common/BookCover';

export const QuickIssueModal: React.FC = () => {
  const { quickIssueModalOpen, setQuickIssueModalOpen, students, books, issueBook, settings } = useLibrary();

  const [studentQuery, setStudentQuery] = useState('');
  const [bookQuery, setBookQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [notes, setNotes] = useState('');

  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!quickIssueModalOpen) return null;

  const filteredStudents = studentQuery
    ? students.filter(
        (s) =>
          s.fullName.toLowerCase().includes(studentQuery.toLowerCase()) ||
          (s.membershipNo && s.membershipNo.toLowerCase().includes(studentQuery.toLowerCase())) ||
          s.admissionNo.toLowerCase().includes(studentQuery.toLowerCase()) ||
          (s.nationalId && s.nationalId.toLowerCase().includes(studentQuery.toLowerCase())) ||
          (s.phone && s.phone.toLowerCase().includes(studentQuery.toLowerCase())) ||
          s.qrCode.toLowerCase().includes(studentQuery.toLowerCase())
      )
    : students.slice(0, 5);

  const filteredBooks = bookQuery
    ? books.filter(
        (b) =>
          b.title.toLowerCase().includes(bookQuery.toLowerCase()) ||
          b.isbn.includes(bookQuery) ||
          b.barcode.includes(bookQuery) ||
          b.qrCode.toLowerCase().includes(bookQuery.toLowerCase())
      )
    : books.slice(0, 5);

  const selectedStudent = students.find((s) => s.id === selectedStudentId);
  const selectedBook = books.find((b) => b.id === selectedBookId);

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedBookId) {
      setResult({ success: false, message: 'Please select both a student and a book to proceed.' });
      return;
    }

    const res = issueBook(selectedStudentId, selectedBookId, notes);
    setResult(res);

    if (res.success) {
      setTimeout(() => {
        // keep modal open for a moment to view receipt or auto close
      }, 1500);
    }
  };

  const handleClose = () => {
    setQuickIssueModalOpen(false);
    setSelectedStudentId('');
    setSelectedBookId('');
    setStudentQuery('');
    setBookQuery('');
    setNotes('');
    setResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0B4F8C] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/10 text-white">
              <BookOpenCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Issue Book Terminal</h2>
              <p className="text-xs text-blue-200">Scan QR/Barcode or search student and catalog</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-blue-100 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleIssue} className="p-6 overflow-y-auto space-y-6 flex-1">
          {result && (
            <div
              className={`p-4 rounded-2xl flex items-start gap-3 border ${
                result.success ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {result.success ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              )}
              <div className="text-xs font-medium">{result.message}</div>
            </div>
          )}

          {/* Step 1: Select Student */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              1. Select Student (Scan Card or Search Admission No)
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="Search student name, admission number (e.g. RLMS/2025/001), or scan card..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-[#0B4F8C] focus:border-transparent outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
              {filteredStudents.map((s) => (
                <div
                  key={s.id}
                  onClick={() => {
                    setSelectedStudentId(s.id);
                    setStudentQuery(s.fullName);
                  }}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                    selectedStudentId === s.id
                      ? 'bg-blue-50/80 border-[#0B4F8C] ring-2 ring-[#0B4F8C]/20'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <img
                    src={s.passportPhoto}
                    alt={s.fullName}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{s.fullName}</p>
                    <p className="text-[10px] text-[#0B4F8C] font-mono font-bold">{s.membershipNo || s.admissionNo}</p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      s.booksBorrowedCount >= settings.maxBooksPerStudent ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {s.booksBorrowedCount}/{settings.maxBooksPerStudent} books
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Step 2: Select Book */}
          <div className="space-y-3 pt-2">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              2. Select Book (Scan Barcode/ISBN or Title Search)
            </label>
            <div className="relative">
              <QrCode className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={bookQuery}
                onChange={(e) => setBookQuery(e.target.value)}
                placeholder="Scan barcode, enter ISBN, or search book title..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-[#0B4F8C] focus:border-transparent outline-hidden"
              />
            </div>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {filteredBooks.map((b) => (
                <div
                  key={b.id}
                  onClick={() => {
                    setSelectedBookId(b.id);
                    setBookQuery(b.title);
                  }}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                    selectedBookId === b.id
                      ? 'bg-blue-50/80 border-[#0B4F8C] ring-2 ring-[#0B4F8C]/20'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BookCover
                      coverUrl={b.coverUrl}
                      title={b.title}
                      author={b.author}
                      category={b.category}
                      className="w-8 h-10 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{b.title}</p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {b.author} • Shelf: <span className="font-semibold text-slate-700">{b.shelfNumber}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        b.availableCopies > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {b.availableCopies} available
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1 font-mono">ISBN: {b.isbn}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Issue Notes / Reference (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Approved for semester project exam study"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-hidden focus:border-[#0B4F8C]"
            />
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              Standard Loan Period: <span className="font-bold text-slate-800">{settings.borrowDurationDays} Days</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!selectedStudentId || !selectedBookId}
                className="px-6 py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-bold shadow-md disabled:opacity-50 transition-all flex items-center gap-2"
              >
                <BookOpenCheck className="w-4 h-4" />
                <span>Confirm & Issue</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
