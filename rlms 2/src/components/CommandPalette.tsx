import React, { useState, useEffect } from 'react';
import {
  Search,
  BookOpen,
  Users,
  LayoutDashboard,
  PlusCircle,
  RotateCcw,
  BookOpenCheck,
  Sparkles,
  Settings,
  X,
  Command,
  ArrowRight,
  ShieldAlert,
  Sun,
  Moon,
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { BookCover } from './common/BookCover';

export const CommandPalette: React.FC = () => {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    books,
    students,
    setActiveView,
    setQuickIssueModalOpen,
    setQuickReturnModalOpen,
    setAiAssistantOpen,
    theme,
    toggleTheme,
    setTheme,
  } = useLibrary();

  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      } else if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(query.toLowerCase()) ||
      b.isbn.includes(query) ||
      b.author.toLowerCase().includes(query.toLowerCase()) ||
      b.category.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 4);

  const filteredStudents = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(query.toLowerCase()) ||
      s.admissionNo.toLowerCase().includes(query.toLowerCase()) ||
      s.department.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 3);

  const handleSelectAction = (action: () => void) => {
    action();
    setCommandPaletteOpen(false);
    setQuery('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center pt-20 px-4 animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-[#0B4F8C]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search books, students, ISBNs..."
            className="flex-1 bg-transparent text-slate-900 text-sm font-medium outline-hidden placeholder:text-slate-400"
            autoFocus
          />
          <button
            onClick={() => setCommandPaletteOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results Container */}
        <div className="p-3 max-h-96 overflow-y-auto space-y-4 divide-y divide-slate-100">
          {/* Quick Actions */}
          <div className="pt-1">
            <p className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Quick System Actions
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <button
                onClick={() => handleSelectAction(() => setQuickIssueModalOpen(true))}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-blue-50 text-slate-800 text-xs font-semibold group transition-colors"
              >
                <div className="p-1.5 rounded-lg bg-blue-100 text-[#0B4F8C] group-hover:bg-[#0B4F8C] group-hover:text-white transition-colors">
                  <BookOpenCheck className="w-4 h-4" />
                </div>
                <span>Issue Book to Student</span>
              </button>

              <button
                onClick={() => handleSelectAction(() => setQuickReturnModalOpen(true))}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-emerald-50 text-slate-800 text-xs font-semibold group transition-colors"
              >
                <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <span>Process Returned Book</span>
              </button>

              <button
                onClick={() => handleSelectAction(() => setAiAssistantOpen(true))}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-amber-50 text-slate-800 text-xs font-semibold group transition-colors"
              >
                <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span>Ask RYSA AI Librarian</span>
              </button>

              <button
                onClick={() => handleSelectAction(() => setActiveView('inventory'))}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-purple-50 text-slate-800 text-xs font-semibold group transition-colors"
              >
                <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <LayoutDashboard className="w-4 h-4" />
                </div>
                <span>Open Interactive Floor Map</span>
              </button>

              <button
                onClick={() => handleSelectAction(() => toggleTheme())}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-100 text-slate-800 text-xs font-semibold group transition-colors"
              >
                <div className="p-1.5 rounded-lg bg-amber-100 text-amber-800 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </div>
                <span>Toggle {theme === 'dark' ? 'Light' : 'Dark'} Theme Mode</span>
              </button>

              <button
                onClick={() => handleSelectAction(() => setActiveView('audit'))}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-red-50 text-slate-800 text-xs font-semibold group transition-colors"
              >
                <div className="p-1.5 rounded-lg bg-red-100 text-red-700 group-hover:bg-red-600 group-hover:text-white transition-colors">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <span>View Security Audit Logs</span>
              </button>
            </div>
          </div>

          {/* Book Search Results */}
          {filteredBooks.length > 0 && (
            <div className="pt-3">
              <p className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Matching Books ({filteredBooks.length})
              </p>
              <div className="space-y-1">
                {filteredBooks.map((book) => (
                  <button
                    key={book.id}
                    onClick={() => handleSelectAction(() => setActiveView('books'))}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <BookCover
                        coverUrl={book.coverUrl}
                        title={book.title}
                        author={book.author}
                        category={book.category}
                        className="w-8 h-10 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{book.title}</p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {book.author} • Shelf: {book.shelfNumber}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      ISBN: {book.isbn}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Student Search Results */}
          {filteredStudents.length > 0 && (
            <div className="pt-3">
              <p className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Matching Students ({filteredStudents.length})
              </p>
              <div className="space-y-1">
                {filteredStudents.map((std) => (
                  <button
                    key={std.id}
                    onClick={() => handleSelectAction(() => setActiveView('students'))}
                    className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={std.passportPhoto}
                        alt={std.fullName}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900">{std.fullName}</p>
                        <p className="text-[10px] text-slate-500">
                          {std.admissionNo} • {std.department}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold">ESC</kbd> to close
          </div>
          <div>RLMS Global Search Engine</div>
        </div>
      </div>
    </div>
  );
};
