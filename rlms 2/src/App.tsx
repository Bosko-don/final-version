import React from 'react';
import { LibraryProvider, useLibrary } from './context/LibraryContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { CommandPalette } from './components/CommandPalette';
import { QuickIssueModal } from './components/QuickIssueModal';
import { QuickReturnModal } from './components/QuickReturnModal';
import { AiLibrarianModal } from './components/AiLibrarianModal';
import { PWAGlobalBanner } from './components/pwa/PWAInstallManager';

import { LoginScreen } from './components/auth/LoginScreen';
import { CreateLibrarianScreen } from './components/auth/CreateLibrarianScreen';

import { DashboardView } from './components/views/DashboardView';
import { AttendanceView } from './components/views/AttendanceView';
import { BooksView } from './components/views/BooksView';
import { CategoriesView } from './components/views/CategoriesView';
import { StudentsView } from './components/views/StudentsView';
import { StaffView } from './components/views/StaffView';
import { BorrowingView } from './components/views/BorrowingView';
import { ReturnsView } from './components/views/ReturnsView';
import { ReservationsView } from './components/views/ReservationsView';
import { FinesView } from './components/views/FinesView';
import { InventoryView } from './components/views/InventoryView';
import { ReportsView } from './components/views/ReportsView';
import { NotificationsView } from './components/views/NotificationsView';
import { SettingsView } from './components/views/SettingsView';
import { AuditLogsView } from './components/views/AuditLogsView';
import { BackupRecoveryView } from './components/views/BackupRecoveryView';

const MainLayout: React.FC = () => {
  const { activeView } = useLibrary();

  const renderCurrentView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'attendance':
        return <AttendanceView />;
      case 'books':
        return <BooksView />;
      case 'categories':
        return <CategoriesView />;
      case 'students':
        return <StudentsView />;
      case 'staff':
        return <StaffView />;
      case 'borrowing':
        return <BorrowingView />;
      case 'returns':
        return <ReturnsView />;
      case 'reservations':
        return <ReservationsView />;
      case 'fines':
        return <FinesView />;
      case 'inventory':
        return <InventoryView />;
      case 'reports':
        return <ReportsView />;
      case 'backup-recovery':
        return <BackupRecoveryView />;
      case 'audit':
        return <AuditLogsView />;
      case 'notifications':
        return <NotificationsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans antialiased selection:bg-[#0B4F8C] selection:text-white">
      {/* PWA Update / Install Global Top Banner */}
      <PWAGlobalBanner />

      {/* Fixed Top Navbar */}
      <Navbar />

      <div className="flex flex-1 pt-16">
        {/* Collapsible Desktop & Mobile Sidebar */}
        <Sidebar />

        {/* Main Content View Container */}
        <main className="flex-1 p-4 lg:p-8 max-w-[1600px] mx-auto w-full transition-all duration-300">
          {renderCurrentView()}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <CommandPalette />
      <QuickIssueModal />
      <QuickReturnModal />
      <AiLibrarianModal />
    </div>
  );
};

const MainAppContent: React.FC = () => {
  const {
    authStatus,
    staff,
    currentLibrarian,
    loginLibrarian,
    refreshAuthStatus,
    isRegisteringSecond,
    setIsRegisteringSecond,
    addAuditLog,
  } = useLibrary();

  if (authStatus === 'loading') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 text-white">
        <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-extrabold tracking-widest uppercase text-blue-200">
          Initializing RLMS Authentication Engine...
        </p>
      </div>
    );
  }

  // First Launch: 0 Accounts -> Force Registration
  if (authStatus === 'unregistered') {
    return (
      <CreateLibrarianScreen
        existingLibrarians={[]}
        isInitialSetup={true}
        onCreated={async (newLib) => {
          addAuditLog(
            'CREATE_LIBRARIAN_ACCOUNT',
            `Primary librarian account registered: '${newLib.fullName}' (${newLib.email}, Staff No: ${newLib.staffNo}, Gender: ${newLib.gender}).`,
            { id: newLib.id, name: newLib.fullName, role: 'Librarian' }
          );
          loginLibrarian(newLib, true);
          await refreshAuthStatus();
        }}
      />
    );
  }

  // Registering 2nd Account
  if (isRegisteringSecond) {
    return (
      <CreateLibrarianScreen
        existingLibrarians={staff}
        isInitialSetup={false}
        onCancel={() => setIsRegisteringSecond(false)}
        onCreated={async (newLib) => {
          addAuditLog(
            'CREATE_LIBRARIAN_ACCOUNT',
            `Secondary librarian account registered: '${newLib.fullName}' (${newLib.email}, Staff No: ${newLib.staffNo}, Gender: ${newLib.gender}).`,
            { id: newLib.id, name: newLib.fullName, role: 'Librarian' }
          );
          setIsRegisteringSecond(false);
          if (!currentLibrarian) {
            loginLibrarian(newLib, true);
          }
          await refreshAuthStatus();
        }}
      />
    );
  }

  // Unauthenticated: Login Screen
  if (authStatus === 'unauthenticated') {
    return (
      <LoginScreen
        existingLibrarians={staff}
        onLoginSuccess={(lib, rememberMe) => {
          loginLibrarian(lib, rememberMe);
        }}
        onRequestRegisterSecond={() => {
          setIsRegisteringSecond(true);
        }}
        onRequestRegisterFirst={() => {
          setIsRegisteringSecond(true);
        }}
      />
    );
  }

  // Authenticated: Main App
  return <MainLayout />;
};

export function App() {
  return (
    <LibraryProvider>
      <MainAppContent />
    </LibraryProvider>
  );
}

export default App;
