import React, { useState } from 'react';
import { UserCheck, Plus, Shield, Mail, Phone, Trash2, CheckCircle2, AlertCircle, ShieldAlert, Clock, User, Sparkles } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Staff } from '../../types';
import { DeleteAccountModal } from '../auth/DeleteAccountModal';

export const StaffView: React.FC = () => {
  const { staff, currentLibrarian, setIsRegisteringSecond, refreshAuthStatus, addAuditLog } = useLibrary();

  const count = staff.length;
  const isFull = count >= 2;

  // Deletion Modal state
  const [targetToDelete, setTargetToDelete] = useState<Staff | null>(null);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <UserCheck className="w-6 h-6 text-[#0B4F8C]" />
              RLMS Librarian Accounts
            </h1>
            <span className="px-3 py-1 rounded-full bg-[#0B4F8C]/10 text-[#0B4F8C] font-black text-xs border border-[#0B4F8C]/20">
              {count} / 2 Accounts Used
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            RYSA Library Management System operates under a strict two-librarian authorization structure (1 Male, 1 Female).
          </p>
        </div>

        <button
          onClick={() => setIsRegisteringSecond(true)}
          disabled={isFull}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-xs shadow-md transition-all shrink-0 ${
            isFull
              ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
              : 'bg-[#0B4F8C] hover:bg-[#083c6c] text-white'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>{isFull ? 'Max Accounts Reached (2/2)' : 'Register 2nd Librarian'}</span>
        </button>
      </div>

      {/* Account Limit Info Banner */}
      {isFull ? (
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-center gap-3">
          <Shield className="w-5 h-5 text-[#0B4F8C] shrink-0" />
          <div>
            <p className="font-extrabold text-slate-900">Maximum Librarian Limit Reached (2 / 2)</p>
            <p className="text-slate-600">
              Both librarian account slots are currently occupied. To add a replacement librarian, one of the accounts must first be deleted by the other active librarian.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-extrabold text-slate-900">1 Librarian Account Slot Available</p>
              <p className="text-amber-800">
                Register the complementary second librarian account to complete full system administration setup.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsRegisteringSecond(true)}
            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs shadow-sm"
          >
            Register Now
          </button>
        </div>
      )}

      {/* Accounts Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <span className="font-extrabold text-slate-900 text-sm">Active Librarian Accounts</span>
          <span className="text-xs text-slate-500 font-medium font-mono">Role: Librarian Only</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">Librarian Name</th>
                <th className="py-3 px-4">Gender</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {staff.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                    No librarian accounts registered.
                  </td>
                </tr>
              ) : (
                staff.map((member) => {
                  const isCurrent = currentLibrarian?.id === member.id;
                  return (
                    <tr key={member.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-900">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#0B4F8C]/10 text-[#0B4F8C] flex items-center justify-center font-black text-sm border border-[#0B4F8C]/20">
                            {member.avatarUrl ? (
                              <img src={member.avatarUrl} alt={member.fullName} className="w-full h-full rounded-full object-cover" />
                            ) : (
                              member.fullName.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div>
                            <span className="font-extrabold text-slate-900 block">{member.fullName}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{member.staffNo}</span>
                          </div>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                              You (Active)
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4 font-bold text-slate-700">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px]">
                          {member.gender || 'Librarian'}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-extrabold">
                        <span className="px-2.5 py-1 rounded-lg bg-[#0B4F8C] text-white text-[11px] font-extrabold shadow-2xs">
                          Librarian
                        </span>
                      </td>
                      <td className="py-4 px-4 font-medium text-slate-600 font-mono">{member.email}</td>
                      <td className="py-4 px-4 font-medium text-slate-600">{member.phone || '—'}</td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {isCurrent ? (
                          <span className="text-[10px] text-slate-400 font-semibold italic">Cannot delete self</span>
                        ) : (
                          <button
                            onClick={() => setTargetToDelete(member)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-extrabold text-xs border border-red-200 transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Account</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}

              {/* Display empty slot indicator if count === 1 */}
              {count === 1 && (
                <tr className="bg-slate-50/50 border-dashed border-t border-slate-200">
                  <td className="py-4 px-6 text-slate-400 italic font-medium">Slot 2 — Unregistered</td>
                  <td className="py-4 px-4 text-slate-400 font-semibold">
                    {staff[0]?.gender === 'Male' ? 'Female' : 'Male'}
                  </td>
                  <td className="py-4 px-4 text-slate-400 font-semibold">Librarian</td>
                  <td className="py-4 px-4 text-slate-400 font-mono">—</td>
                  <td className="py-4 px-4 text-slate-400">—</td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-bold">
                      Available Slot
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => setIsRegisteringSecond(true)}
                      className="px-3 py-1 rounded-xl bg-[#0B4F8C] text-white font-extrabold text-xs"
                    >
                      Register Slot 2
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Account Modal */}
      {currentLibrarian && targetToDelete && (
        <DeleteAccountModal
          currentLibrarian={currentLibrarian}
          targetLibrarian={targetToDelete}
          isOpen={Boolean(targetToDelete)}
          onClose={() => setTargetToDelete(null)}
          onDeleted={async () => {
            setTargetToDelete(null);
            await refreshAuthStatus();
          }}
          addAuditLog={addAuditLog}
        />
      )}
    </div>
  );
};
