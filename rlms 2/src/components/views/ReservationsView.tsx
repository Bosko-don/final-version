import React, { useState } from 'react';
import { Clock, Plus, Search, BookOpen, User, CheckCircle2, XCircle } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export const ReservationsView: React.FC = () => {
  const { reservations, reserveBook, cancelReservation, books, students, currentUser } = useLibrary();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('');

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedBookId) return;
    reserveBook(selectedStudentId, selectedBookId);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-600" />
            Book Holds & Reservations Queue
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Student hold queues for currently borrowed high-demand titles
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Place New Hold</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px] bg-slate-50">
                <th className="py-3.5 px-4">Queue Position</th>
                <th className="py-3.5 px-4">Book Title</th>
                <th className="py-3.5 px-4">Student Name</th>
                <th className="py-3.5 px-4">Reserved Date</th>
                <th className="py-3.5 px-4">Expires On</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reservations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                    <Clock className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    No active book holds or reservations in queue.
                  </td>
                </tr>
              ) : (
                reservations.map((res) => (
                <tr key={res.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-900 font-black text-xs inline-flex items-center justify-center">
                      #{res.queuePosition}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{res.bookTitle}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800">{res.studentName}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{res.reservedAt}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{res.expiresAt}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        res.status === 'Pending'
                          ? 'bg-amber-100 text-amber-800'
                          : res.status === 'Ready'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {res.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {res.status === 'Pending' && (
                      <button
                        onClick={() => cancelReservation(res.id)}
                        className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-bold text-[10px] transition-colors"
                      >
                        Cancel Hold
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Place Hold Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-amber-500 text-slate-950 flex items-center justify-between font-bold">
              <span>Place Book Hold / Reservation</span>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg hover:bg-black/10">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReserve} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Student</label>
                <select
                  required
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  <option value="">-- Choose Student --</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.admissionNo})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Book Title</label>
                <select
                  required
                  value={selectedBookId}
                  onChange={(e) => setSelectedBookId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  <option value="">-- Choose Book Title --</option>
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({b.availableCopies} available)
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold shadow-md">
                  Confirm Hold
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
