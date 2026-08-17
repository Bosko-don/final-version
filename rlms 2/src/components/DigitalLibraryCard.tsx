import React, { useState } from 'react';
import { Student, LibrarySettings } from '../types';
import { X, Printer, Copy, Check, QrCode, CreditCard, ShieldCheck } from 'lucide-react';
import { generateBarcodeData } from '../utils/membership';

interface Props {
  student: Student;
  settings: LibrarySettings;
  onClose: () => void;
}

export const DigitalLibraryCard: React.FC<Props> = ({ student, settings, onClose }) => {
  const [copied, setCopied] = useState(false);

  const memNo = student.membershipNo || student.admissionNo;
  const barcodeBars = generateBarcodeData(memNo);

  const handleCopy = () => {
    navigator.clipboard.writeText(memNo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold uppercase tracking-wider">Official Library Membership Card</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Card Area */}
        <div className="p-6 space-y-5 bg-slate-100/50">
          {/* CR80 Standard ID Card Container */}
          <div
            id="printable-library-card"
            className="w-full bg-gradient-to-br from-[#0B4F8C] via-[#093C6C] to-slate-900 text-white rounded-2xl p-5 shadow-xl border border-blue-400/30 relative overflow-hidden space-y-4"
            style={{ aspectRatio: '1.586 / 1' }}
          >
            {/* Subtle background graphic pattern */}
            <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-white/5 rounded-full pointer-events-none blur-2xl" />

            {/* Card Header: Logo & Library Name */}
            <div className="flex items-center justify-between pb-3 border-b border-white/15">
              <div className="flex items-center gap-2.5">
                {settings.logoUrl ? (
                  <img src={settings.logoUrl} alt="Logo" className="w-7 h-7 object-contain rounded-md" />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shadow-xs">
                    R
                  </div>
                )}
                <div>
                  <h3 className="font-extrabold text-xs tracking-wide text-white leading-tight">
                    {settings.libraryName}
                  </h3>
                  <p className="text-[9px] text-blue-200 font-mono">CODE: {settings.libraryCode}</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[9px] font-extrabold tracking-wider uppercase flex items-center gap-1">
                <ShieldCheck className="w-2.5 h-2.5" />
                {student.status}
              </span>
            </div>

            {/* Student Info Body */}
            <div className="flex gap-4 items-center">
              {student.passportPhoto ? (
                <img
                  src={student.passportPhoto}
                  alt={student.fullName}
                  className="w-16 h-20 rounded-xl object-cover border-2 border-white/80 shadow-md shrink-0 bg-slate-800"
                />
              ) : (
                <div className="w-16 h-20 rounded-xl bg-slate-800 text-white font-extrabold text-xl flex items-center justify-center border-2 border-white/80 shrink-0">
                  {student.fullName.charAt(0)}
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-1">
                <div>
                  <p className="text-[9px] font-mono text-blue-200 uppercase tracking-wider">Member Name</p>
                  <h4 className="font-black text-sm text-white truncate leading-tight">{student.fullName}</h4>
                </div>

                <div className="grid grid-cols-2 gap-1 pt-0.5">
                  <div>
                    <p className="text-[8px] font-mono text-blue-200 uppercase">Admission No</p>
                    <p className="text-[10px] font-mono font-bold text-slate-200 truncate">{student.admissionNo}</p>
                  </div>
                  <div>
                    <p className="text-[8px] font-mono text-blue-200 uppercase">Department</p>
                    <p className="text-[10px] font-bold text-slate-200 truncate">{student.department}</p>
                  </div>
                </div>

                <div>
                  <p className="text-[8px] font-mono text-amber-300 uppercase font-extrabold tracking-wider">
                    Library Membership Number
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-300 font-mono text-xs font-black tracking-wider">
                    {memNo}
                  </div>
                </div>
              </div>
            </div>

            {/* Card Footer: Barcode & QR Code */}
            <div className="pt-2 border-t border-white/15 flex items-center justify-between gap-2">
              <div className="flex-1 bg-white p-1.5 rounded-lg text-slate-900 flex flex-col items-center justify-center">
                <div className="flex items-center gap-0.5 h-6 w-full justify-center">
                  {barcodeBars.map((isDark, idx) => (
                    <span
                      key={idx}
                      className={`h-full ${isDark ? 'bg-slate-900' : 'bg-transparent'}`}
                      style={{ width: isDark ? '2px' : '1px' }}
                    />
                  ))}
                </div>
                <span className="text-[8px] font-mono font-bold text-slate-700 tracking-widest leading-none mt-0.5">
                  {memNo}
                </span>
              </div>

              {/* QR Code graphic */}
              <div className="w-10 h-10 bg-white p-1 rounded-lg shrink-0 flex items-center justify-center">
                <div className="grid grid-cols-3 gap-0.5 w-full h-full">
                  {[...Array(9)].map((_, i) => (
                    <div
                      key={i}
                      className={`rounded-xs ${i % 2 === 0 ? 'bg-slate-900' : 'bg-slate-300'}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Membership Actions Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Membership Number:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-extrabold text-slate-900">{memNo}</span>
                <button
                  onClick={handleCopy}
                  className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1 text-[11px] font-bold"
                  title="Copy Membership Number"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-500 border-t border-slate-100 pt-2">
              <div>
                Registration Date: <span className="font-bold text-slate-800">{student.memberSince}</span>
              </div>
              <div>
                Course: <span className="font-bold text-slate-800">{student.course}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-md flex items-center gap-2 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print Library Card (CR80)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
