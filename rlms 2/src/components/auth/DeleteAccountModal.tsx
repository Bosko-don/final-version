import React, { useState } from 'react';
import { AlertTriangle, Lock, Trash2, X, ShieldAlert } from 'lucide-react';
import { Staff } from '../../types';
import { deleteLibrarianAccountRecord } from '../../lib/librarianAuth';

interface DeleteAccountModalProps {
  currentLibrarian: Staff;
  targetLibrarian: Staff;
  isOpen: boolean;
  onClose: () => void;
  onDeleted: () => void;
  addAuditLog: (action: string, details: string) => void;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  currentLibrarian,
  targetLibrarian,
  isOpen,
  onClose,
  onDeleted,
  addAuditLog,
}) => {
  const [confirmationText, setConfirmationText] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isSelf = currentLibrarian.id === targetLibrarian.id;

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSelf) {
      setError('Security Error: You cannot delete your own librarian account.');
      return;
    }

    if (confirmationText !== 'DELETE') {
      setError('Please type "DELETE" exactly to confirm account deletion.');
      return;
    }

    if (!password) {
      setError('Please enter your password for security authentication.');
      return;
    }

    setLoading(true);
    try {
      await deleteLibrarianAccountRecord(
        currentLibrarian.id,
        password,
        targetLibrarian.id,
        confirmationText
      );

      // Record in audit log
      addAuditLog(
        'DELETE_LIBRARIAN_ACCOUNT',
        `Librarian account '${targetLibrarian.fullName}' (${targetLibrarian.email}) was permanently deleted by ${currentLibrarian.fullName} (${currentLibrarian.email}). All library data and records created by this account were preserved.`
      );

      onDeleted();
      onClose();
    } catch (err: any) {
      console.error('Delete account error:', err);
      setError(err.message || 'Deletion failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="bg-red-600 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-red-100" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm tracking-tight">Delete Librarian Account</h3>
              <p className="text-[10px] text-red-100 font-medium">Permanent Account Removal</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors text-white/80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleDelete} className="p-6 space-y-4">
          {isSelf ? (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Self-Deletion Prohibited</p>
                <p className="mt-0.5 text-[11px] font-normal text-amber-800">
                  You cannot delete your own librarian account. Only the secondary registered librarian can initiate account removal.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Warning Banner */}
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs space-y-1">
                <p className="font-extrabold flex items-center gap-1.5 text-red-700">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Are you sure you want to permanently delete this librarian account?</span>
                </p>
                <p className="text-[11px] text-red-800 font-medium">
                  Deleting this librarian account will revert the system state to <strong>1 / 2 Accounts Used</strong>.
                </p>
                <p className="text-[10px] text-slate-600 pt-1 border-t border-red-200/60 font-mono">
                  Note: All library books, student profiles, borrowing ledgers, attendance records, and reports created by this librarian will be safely preserved.
                </p>
              </div>

              {/* Target Account Summary */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Account Name:</span>
                  <span className="font-extrabold text-slate-900">{targetLibrarian.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Email Address:</span>
                  <span className="font-bold text-[#0B4F8C]">{targetLibrarian.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Gender / Role:</span>
                  <span className="font-bold text-slate-700">{targetLibrarian.gender} • Librarian</span>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-100 border border-red-300 text-red-800 text-xs font-bold">
                  {error}
                </div>
              )}

              {/* Confirmation Text Entry */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Type <span className="text-red-600 font-black">DELETE</span> to confirm:
                </label>
                <input
                  type="text"
                  required
                  value={confirmationText}
                  onChange={(e) => setConfirmationText(e.target.value)}
                  placeholder="Type DELETE"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 font-mono font-bold"
                />
              </div>

              {/* Requester Password Entry */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Your Librarian Password (for verification):
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 font-medium"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Permanently Delete</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
