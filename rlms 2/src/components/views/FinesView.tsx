import React, { useState } from 'react';
import { CircleDollarSign, Search, CheckCircle2, DollarSign, Printer, X, Receipt } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Fine } from '../../types';

export const FinesView: React.FC = () => {
  const { fines, payFine, settings, currentUser } = useLibrary();

  const [search, setSearch] = useState('');
  const [payingFine, setPayingFine] = useState<Fine | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'M-Pesa' | 'Waived'>('M-Pesa');
  const [receiptModalFine, setReceiptModalFine] = useState<Fine | null>(null);

  const filtered = fines.filter(
    (f) =>
      f.studentName.toLowerCase().includes(search.toLowerCase()) ||
      f.bookTitle.toLowerCase().includes(search.toLowerCase())
  );

  const totalUnpaid = fines.filter((f) => !f.isPaid).reduce((acc, f) => acc + f.amount, 0);
  const totalCollected = fines.filter((f) => f.isPaid).reduce((acc, f) => acc + f.amount, 0);

  const handleProcessPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingFine) return;
    payFine(payingFine.id, paymentMethod);
    const updated = fines.find((f) => f.id === payingFine.id);
    setPayingFine(null);
    if (updated) {
      setReceiptModalFine(updated);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <CircleDollarSign className="w-5 h-5 text-emerald-600" />
            Overdue Fine & Lost Book Assessment
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Collection ledger, payment processing (M-Pesa, Cash, Card), and official library receipts
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            Collected: KES {totalCollected.toFixed(2)}
          </div>
          <div className="px-4 py-2 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold">
            Outstanding: KES {totalUnpaid.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or book title..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-600 outline-hidden"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px] bg-slate-50">
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Book Title</th>
                <th className="py-3.5 px-4">Reason</th>
                <th className="py-3.5 px-4">Date Assigned</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Payment Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                    <CircleDollarSign className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    No overdue fines or penalty assessments found.
                  </td>
                </tr>
              ) : (
                filtered.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{f.studentName}</td>
                  <td className="py-3.5 px-4 text-slate-700 font-medium">{f.bookTitle}</td>
                  <td className="py-3.5 px-4 text-slate-600 font-medium">{f.reason}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{f.dateAssigned}</td>
                  <td className="py-3.5 px-4 font-mono font-black text-slate-900">KES {f.amount.toFixed(2)}</td>
                  <td className="py-3.5 px-4">
                    {f.isPaid ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3" /> Paid ({f.paymentMethod})
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
                        Pending Payment
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {!f.isPaid ? (
                      <button
                        onClick={() => setPayingFine(f)}
                        className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
                      >
                        Collect Payment
                      </button>
                    ) : (
                      <button
                        onClick={() => setReceiptModalFine(f)}
                        className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px]"
                      >
                        View Receipt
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

      {/* Pay Modal */}
      {payingFine && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-emerald-700 text-white flex items-center justify-between font-bold">
              <span>Collect Fine Payment</span>
              <button onClick={() => setPayingFine(null)} className="p-1 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProcessPay} className="p-6 space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl space-y-1">
                <p className="text-xs text-slate-500">Student Name:</p>
                <p className="text-sm font-bold text-slate-900">{payingFine.studentName}</p>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200">
                  <span className="text-slate-600">Total Amount Due:</span>
                  <span className="font-mono font-black text-emerald-700 text-base">KES {payingFine.amount.toFixed(2)}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Payment Method</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['M-Pesa', 'Cash', 'Card', 'Waived'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                        paymentMethod === m
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPayingFine(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold shadow-md">
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptModalFine && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-emerald-600" />
                Library Fine Payment Receipt
              </span>
              <button onClick={() => setReceiptModalFine(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2 font-mono">
              <div className="text-center pb-2 border-b border-slate-200">
                <p className="font-bold text-slate-900">{settings.libraryName}</p>
                <p className="text-[10px] text-slate-500">Official Payment Slip</p>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">Receipt No:</span>
                <span className="font-bold text-slate-900">{receiptModalFine.receiptNo || 'RCP-2026-8819'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Student:</span>
                <span className="font-bold text-slate-900">{receiptModalFine.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Book Title:</span>
                <span className="font-bold text-slate-900 truncate max-w-[150px]">{receiptModalFine.bookTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method:</span>
                <span className="font-bold text-emerald-700">{receiptModalFine.paymentMethod}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 font-extrabold text-sm">
                <span>Amount Paid:</span>
                <span className="text-emerald-700">KES {receiptModalFine.amount.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-md flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print Payment Slip</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
