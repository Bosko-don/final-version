import React, { useState } from 'react';
import {
  Search,
  Bell,
  Sparkles,
  BookOpenCheck,
  RotateCcw,
  Settings,
  ChevronDown,
  Command,
  Library,
  LogOut,
  User as UserIcon,
  ShieldCheck,
  WifiOff,
  Database,
  Sun,
  Moon,
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { LibrarianProfileModal } from './auth/LibrarianProfileModal';
import { PWAInstallNavbarButton } from './pwa/PWAInstallManager';
import { LiveClock } from './common/LiveClock';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    currentLibrarian,
    logoutLibrarian,
    isFirebaseConnected,
    isOnline,
    offlineCatalogCount,
    settings,
    theme,
    toggleTheme,
    setCommandPaletteOpen,
    setQuickIssueModalOpen,
    setQuickReturnModalOpen,
    setAiAssistantOpen,
    notifications,
    markNotificationRead,
    setActiveView,
    refreshAuthStatus,
  } = useLibrary();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <>
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 shadow-xs backdrop-blur-md bg-white/95">
        <div className="px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left branding */}
          <div className="flex items-center gap-3">
            <div
              onClick={() => setActiveView('dashboard')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#0B4F8C] flex items-center justify-center text-white font-bold shadow-md shadow-blue-900/20 group-hover:bg-[#083c6c] transition-all border border-[#D4AF37]/30">
                <Library className="w-5 h-5 text-amber-200" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif-editorial font-bold text-slate-900 tracking-wide text-xl leading-none">
                    RYSA<span className="text-[#D4AF37]">.</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#0B4F8C]/10 text-[#0B4F8C] font-bold border border-[#0B4F8C]/20 flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${isFirebaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                    Firebase
                  </span>
                  {!isOnline && (
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 font-bold border border-amber-300 flex items-center gap-1">
                      <WifiOff className="w-3 h-3 text-amber-600" />
                      Offline Cache
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 font-medium hidden sm:block tracking-tight mt-0.5">
                  {settings.libraryName}
                </p>
              </div>
            </div>
          </div>

          {/* Search bar & Global Command Palette trigger */}
          <div className="flex-1 max-w-xl mx-4 hidden md:block">
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="w-full flex items-center justify-between px-4 py-2 rounded-xl bg-[#F7FAFC] hover:bg-slate-100/80 border border-slate-200/90 text-slate-500 text-sm transition-all text-left group shadow-2xs"
            >
              <div className="flex items-center gap-2.5">
                <Search className="w-4 h-4 text-slate-400 group-hover:text-[#0B4F8C] transition-colors" />
                <span className="text-slate-500 text-xs sm:text-sm">Search ISBN, Book Title, Student ID, or Barcode...</span>
              </div>
              <kbd className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-slate-500 bg-white rounded-md border border-slate-200 shadow-2xs">
                <Command className="w-3 h-3" /> K
              </kbd>
            </button>
          </div>

          {/* Right action controls */}
          <div className="flex items-center gap-2.5">
            {/* Live Real-Time Clock (Africa/Nairobi UTC+03:00) */}
            <LiveClock />

            {/* PWA Install Button */}
            <PWAInstallNavbarButton />

            {/* Quick Issue & Return buttons */}
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={() => setQuickIssueModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white font-medium text-xs shadow-sm transition-all"
                title="Issue Book to Student"
              >
                <BookOpenCheck className="w-4 h-4" />
                <span>Issue Book</span>
              </button>

              <button
                onClick={() => setQuickReturnModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs border border-slate-200 transition-all"
                title="Process Returned Book"
              >
                <RotateCcw className="w-4 h-4 text-emerald-600" />
                <span>Return Book</span>
              </button>
            </div>

            {/* AI Assistant Button */}
            <button
              onClick={() => setAiAssistantOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold text-xs shadow-sm shadow-amber-500/20 transition-all animate-pulse"
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">Ask RYSA AI</span>
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-all flex items-center justify-center ${
                theme === 'dark'
                  ? 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700 shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 shadow-2xs'
              }`}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-300 transition-transform duration-300 hover:rotate-45" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700 transition-transform duration-300 hover:-rotate-12" />
              )}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 relative transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white font-bold text-[10px] flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">Notifications</span>
                    <span className="text-xs text-[#0B4F8C] font-medium">{unreadCount} unread</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        No notifications at this time
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={`p-3 text-xs hover:bg-slate-50 cursor-pointer transition-colors ${
                            !n.isRead ? 'bg-blue-50/50' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <span className="font-semibold text-slate-800">{n.title}</span>
                            <span className="text-[10px] text-slate-400 whitespace-nowrap">{n.date}</span>
                          </div>
                          <p className="text-slate-600 leading-snug">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-2 border-t border-slate-100 text-center">
                    <button
                      onClick={() => {
                        setActiveView('notifications');
                        setNotificationsOpen(false);
                      }}
                      className="text-xs font-semibold text-[#0B4F8C] hover:underline"
                    >
                      View All Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-100 border border-slate-200 transition-colors"
              >
                <img
                  src={
                    currentUser.avatarUrl ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'
                  }
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full object-cover border-2 border-[#D4AF37] shadow-xs"
                />
                <div className="text-left hidden lg:block">
                  <p className="text-xs font-bold text-slate-900 leading-tight">{currentUser.name}</p>
                  <p className="text-[10px] font-semibold text-[#0B4F8C] uppercase tracking-wider">Librarian</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="p-3 bg-slate-50 rounded-xl mb-2">
                    <p className="font-bold text-slate-900 text-sm">{currentUser.name}</p>
                    <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                    <div className="mt-2 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#0B4F8C] text-white">
                        <ShieldCheck className="w-3 h-3 text-amber-300" />
                        Librarian
                      </span>
                      {currentUser.gender && (
                        <span className="text-[10px] text-slate-600 font-bold px-1.5 py-0.5 rounded bg-slate-200">
                          {currentUser.gender}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-1 space-y-1">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        setProfileModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 rounded-xl transition-colors font-medium"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-slate-500" />
                      <span>Librarian Profile</span>
                    </button>

                    <button
                      onClick={() => {
                        toggleTheme();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 rounded-xl transition-colors font-medium"
                    >
                      <div className="flex items-center gap-2">
                        {theme === 'dark' ? (
                          <Sun className="w-3.5 h-3.5 text-amber-400" />
                        ) : (
                          <Moon className="w-3.5 h-3.5 text-slate-500" />
                        )}
                        <span>Theme: {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                        {theme === 'dark' ? 'Dark' : 'Light'}
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveView('settings');
                        setUserDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 rounded-xl transition-colors font-medium"
                    >
                      <Settings className="w-3.5 h-3.5 text-slate-500" />
                      <span>System Settings</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logoutLibrarian();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-xl transition-colors font-bold"
                    >
                      <LogOut className="w-3.5 h-3.5 text-red-500" />
                      <span>Log Out of RLMS</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Profile Modal */}
      {currentLibrarian && (
        <LibrarianProfileModal
          currentLibrarian={currentLibrarian}
          isOpen={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
          onProfileUpdated={() => {
            refreshAuthStatus();
          }}
        />
      )}
    </>
  );
};
