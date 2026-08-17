import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, Download, Upload, RefreshCw, CheckCircle2, ShieldAlert, Monitor, Laptop, Check, Sun, Moon, Palette } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { usePWAInstall } from '../pwa/PWAInstallManager';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, resetToDefaults, books, students, borrowings, fines, categories, shelves, setActiveView, theme, setTheme, toggleTheme } = useLibrary();

  const [formData, setFormData] = useState({ ...settings });
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // Export JSON Database
  const exportDatabase = () => {
    const fullDb = {
      settings,
      books,
      students,
      borrowings,
      fines,
      categories,
      shelves,
      exportedAt: new Date().toISOString(),
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(fullDb, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `RLMS_Full_Database_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON Database
  const handleImportDatabase = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (event.target.files && event.target.files[0]) {
      fileReader.readAsText(event.target.files[0], 'UTF-8');
      fileReader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target?.result as string);
          if (parsed.books && parsed.students) {
            localStorage.setItem('rlms_books', JSON.stringify(parsed.books));
            localStorage.setItem('rlms_students', JSON.stringify(parsed.students));
            if (parsed.settings) localStorage.setItem('rlms_settings', JSON.stringify(parsed.settings));
            window.location.reload();
          } else {
            alert('Invalid backup file format.');
          }
        } catch (err) {
          alert('Error parsing JSON backup file.');
        }
      };
    }
  };

  const { isInstallable, isStandalone, isInstalled, triggerInstall } = usePWAInstall();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-[#0B4F8C]" />
            Library System Configuration & Policies
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Global limits, loan terms, overdue fine rates, operating hours, and database backup
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold animate-in fade-in">
            <CheckCircle2 className="w-4 h-4" /> Settings Saved Successfully
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: General Library Info */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2">
            Library Identity & Contact Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Library Name</label>
              <input
                type="text"
                value={formData.libraryName}
                onChange={(e) => setFormData({ ...formData, libraryName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium outline-hidden focus:border-[#0B4F8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Institution / University</label>
              <input
                type="text"
                value={formData.institution}
                onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium outline-hidden focus:border-[#0B4F8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Email</label>
              <input
                type="email"
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium outline-hidden focus:border-[#0B4F8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium outline-hidden focus:border-[#0B4F8C]"
              />
            </div>
          </div>

          <h3 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2 pt-4 flex items-center gap-2">
            Library Membership Number Generator Settings
          </h3>

          <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-amber-900 uppercase tracking-wider block">
                  Live Membership Format Preview
                </span>
                <span className="font-mono text-base font-black text-slate-900">
                  {`${(formData.membershipPrefix || 'RLMS').trim().toUpperCase()}${
                    formData.membershipSeparator || '/'
                  }${new Date().getFullYear()}${formData.membershipSeparator || '/'}${String(
                    formData.membershipStartingSeq || 1
                  ).padStart(formData.membershipPadDigits || 3, '0')}${(
                    formData.membershipSeriesLetter !== undefined ? formData.membershipSeriesLetter : 'A'
                  )
                    .trim()
                    .toUpperCase()}`}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-200 text-amber-900 text-[10px] font-bold">
                Auto-Sequential
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Prefix</label>
                <input
                  type="text"
                  value={formData.membershipPrefix || 'RLMS'}
                  onChange={(e) => setFormData({ ...formData, membershipPrefix: e.target.value })}
                  placeholder="RLMS"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold uppercase outline-hidden focus:border-[#0B4F8C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Separator</label>
                <select
                  value={formData.membershipSeparator || '/'}
                  onChange={(e) => setFormData({ ...formData, membershipSeparator: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold outline-hidden focus:border-[#0B4F8C]"
                >
                  <option value="/">Forward Slash ( / )</option>
                  <option value="-">Hyphen ( - )</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Series / Checksum Letter</label>
                <input
                  type="text"
                  maxLength={3}
                  value={formData.membershipSeriesLetter !== undefined ? formData.membershipSeriesLetter : 'A'}
                  onChange={(e) => setFormData({ ...formData, membershipSeriesLetter: e.target.value })}
                  placeholder="A"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold uppercase outline-hidden focus:border-[#0B4F8C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Starting Sequence</label>
                <input
                  type="number"
                  min="1"
                  value={formData.membershipStartingSeq || 1}
                  onChange={(e) => setFormData({ ...formData, membershipStartingSeq: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold outline-hidden focus:border-[#0B4F8C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Sequence Digits Padding</label>
                <select
                  value={formData.membershipPadDigits || 3}
                  onChange={(e) => setFormData({ ...formData, membershipPadDigits: parseInt(e.target.value) || 3 })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold outline-hidden focus:border-[#0B4F8C]"
                >
                  <option value={3}>3 Digits (001)</option>
                  <option value={4}>4 Digits (0001)</option>
                  <option value={5}>5 Digits (00001)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Yearly Sequence Reset</label>
                <select
                  value={formData.membershipResetYearly !== false ? 'true' : 'false'}
                  onChange={(e) => setFormData({ ...formData, membershipResetYearly: e.target.value === 'true' })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold outline-hidden focus:border-[#0B4F8C]"
                >
                  <option value="true">Reset Every New Year (e.g. 2026/001A)</option>
                  <option value="false">Continuous Sequence Across Years</option>
                </select>
              </div>
            </div>
          </div>

          <h3 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2 pt-4">
            Circulation Rules & Overdue Fines
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Max Books / Student</label>
              <input
                type="number"
                min="1"
                max="10"
                value={formData.maxBooksPerStudent}
                onChange={(e) => setFormData({ ...formData, maxBooksPerStudent: parseInt(e.target.value) || 3 })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold outline-hidden focus:border-[#0B4F8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Borrow Duration (Days)</label>
              <input
                type="number"
                min="1"
                value={formData.borrowDurationDays}
                onChange={(e) => setFormData({ ...formData, borrowDurationDays: parseInt(e.target.value) || 14 })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold outline-hidden focus:border-[#0B4F8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Daily Overdue Fine (KES)</label>
              <input
                type="number"
                step="0.50"
                min="0"
                value={formData.dailyFineRate}
                onChange={(e) => setFormData({ ...formData, dailyFineRate: parseFloat(e.target.value) || 1.0 })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-red-600 outline-hidden focus:border-[#0B4F8C]"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-bold shadow-md flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Policy Settings</span>
            </button>
          </div>
        </div>

        {/* Right Column: Database Backup & Maintenance */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
          {/* Theme & Display Appearance */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#0B4F8C]" />
                Display & Theme Mode
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0B4F8C]/10 text-[#0B4F8C]">
                Active: {theme === 'dark' ? 'Dark' : 'Light'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Select between Classic Editorial Light and Deep Blue Professional Dark
            </p>

            <div className="grid grid-cols-2 gap-3 mt-3">
              {/* Light Mode Option */}
              <button
                type="button"
                onClick={() => {
                  setTheme('light');
                  setFormData((prev) => ({ ...prev, themeMode: 'light' }));
                }}
                className={`p-3 rounded-2xl border-2 text-left transition-all relative ${
                  theme === 'light'
                    ? 'border-[#0B4F8C] bg-blue-50/50 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-7 h-7 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                    <Sun className="w-4 h-4" />
                  </div>
                  {theme === 'light' && (
                    <div className="w-4 h-4 rounded-full bg-[#0B4F8C] text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </div>
                <p className="text-xs font-bold text-slate-900">Light Mode</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Classic High-Contrast Editorial</p>
              </button>

              {/* Dark Mode Option */}
              <button
                type="button"
                onClick={() => {
                  setTheme('dark');
                  setFormData((prev) => ({ ...prev, themeMode: 'dark' }));
                }}
                className={`p-3 rounded-2xl border-2 text-left transition-all relative ${
                  theme === 'dark'
                    ? 'border-amber-400 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-900/90 text-white'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-7 h-7 rounded-xl bg-slate-800 text-amber-300 flex items-center justify-center">
                    <Moon className="w-4 h-4" />
                  </div>
                  {theme === 'dark' && (
                    <div className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </div>
                <p className="text-xs font-bold text-white">Dark Mode</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Deep Slate & Blue Luxury</p>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">Database Backup & Import</h3>
              <p className="text-xs text-slate-500 mt-0.5">Export or restore full library state JSON</p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={exportDatabase}
                className="w-full p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all flex items-center justify-center gap-2 border border-slate-200"
              >
                <Download className="w-4 h-4" />
                <span>Export Full Database Backup</span>
              </button>

              <label className="w-full p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all flex items-center justify-center gap-2 border border-slate-200 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Restore Database from JSON</span>
                <input type="file" accept=".json" onChange={handleImportDatabase} className="hidden" />
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-[#0B4F8C] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-red-600" /> Security Audit Log Engine
              </h4>
            </div>
            <p className="text-xs text-slate-500">
              View real-time, immutable security audit logs recording librarian logins, account governance, password resets, and system parameter modifications.
            </p>
            <button
              type="button"
              onClick={() => setActiveView('audit')}
              className="w-full py-2.5 rounded-2xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4 text-[#D4AF37]" />
              <span>View Centralized Security Audit Logs</span>
            </button>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-red-600 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" /> System Reset
            </h4>
            <p className="text-xs text-slate-500">
              Reset system state back to clean production baseline (retaining only Super Administrator).
            </p>
            <button
              type="button"
              onClick={() => {
                if (confirm('Are you sure you want to reset all library data to factory defaults?')) {
                  resetToDefaults();
                }
              }}
              className="w-full py-2.5 rounded-2xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-extrabold transition-all border border-red-200 flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reset Factory Defaults</span>
            </button>
          </div>

          {/* Desktop PWA Status Card */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-[#0B4F8C] flex items-center gap-1.5">
                <Laptop className="w-4 h-4 text-[#0B4F8C]" /> Desktop PWA Application
              </h4>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${isStandalone ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>
                {isStandalone ? 'Installed (Standalone)' : 'Web Browser'}
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              RYSA Library Management System (RLMS) can be installed directly as a standalone desktop app on Windows, macOS, Linux, and ChromeOS.
            </p>

            {isStandalone ? (
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800 font-bold">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Running in native Desktop App window mode. Live Firebase synchronization active.</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => triggerInstall()}
                disabled={!isInstallable}
                className={`w-full py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 shadow-xs ${
                  isInstallable
                    ? 'bg-[#0B4F8C] hover:bg-[#083c6c] text-white cursor-pointer'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                }`}
              >
                <Monitor className="w-4 h-4" />
                <span>{isInstallable ? 'Install RLMS Desktop Application' : 'PWA Install Ready'}</span>
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};
