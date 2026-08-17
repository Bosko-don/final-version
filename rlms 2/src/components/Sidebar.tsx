import React, { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  FolderKanban,
  Users,
  UserCheck,
  BookMarked,
  RotateCcw,
  Clock,
  CircleDollarSign,
  Boxes,
  MapPin,
  BarChart3,
  Sparkles,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  LogOut,
  HelpCircle,
  HelpCircle as QuestionIcon,
  QrCode,
  DoorOpen,
  Database,
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';

export const Sidebar: React.FC = () => {
  const { activeView, setActiveView, currentUser, notifications, setAiAssistantOpen } = useLibrary();
  const [collapsed, setCollapsed] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'attendance', label: 'Entry & Exit Attendance', icon: DoorOpen },
    { id: 'books', label: 'Books Catalog', icon: BookOpen },
    { id: 'categories', label: 'Categories', icon: FolderKanban },
    { id: 'students', label: 'Student Directory', icon: Users },
    { id: 'staff', label: 'Staff Roster', icon: UserCheck },
    { id: 'borrowing', label: 'Borrowing Ledger', icon: BookMarked },
    { id: 'returns', label: 'Return Processing', icon: RotateCcw },
    { id: 'reservations', label: 'Reservations', icon: Clock },
    { id: 'fines', label: 'Fine Collection', icon: CircleDollarSign },
    { id: 'inventory', label: 'Floor Map & Inventory', icon: MapPin },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'backup-recovery', label: 'Backup & Recovery', icon: Database },
    { id: 'audit', label: 'Security Audit Logs', icon: ShieldAlert },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'settings', label: 'System Settings', icon: Settings },
  ];

  const filteredItems = navItems;

  return (
    <aside
      className={`relative bg-white border-r border-slate-200/80 flex flex-col transition-all duration-300 z-20 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Collapse toggle button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3.5 top-5 w-7 h-7 rounded-full bg-white border border-slate-200 text-slate-600 shadow-md flex items-center justify-center hover:bg-slate-50 hover:text-[#0B4F8C] transition-all z-30"
        title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {/* Role Badge Indicator */}
      <div className="p-4 border-b border-slate-100">
        <div
          className={`flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <div className="w-8 h-8 rounded-lg bg-[#0B4F8C] text-white flex items-center justify-center font-bold text-xs shrink-0">
            LB
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-900 truncate">Librarian</p>
              <p className="text-[10px] text-slate-500 truncate">{currentUser.name}</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all relative ${
                isActive
                  ? 'bg-[#0B4F8C] text-white shadow-md shadow-blue-900/20 border-l-4 border-[#D4AF37]'
                  : 'text-slate-600 hover:bg-slate-100/90 hover:text-slate-900'
              } ${collapsed ? 'justify-center px-0' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-300' : 'text-slate-500'}`} />
              {!collapsed && <span className="truncate">{item.label}</span>}

              {/* Badge count */}
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`ml-auto px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-amber-400 text-slate-900' : 'bg-red-500 text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* AI Assistant Quick Trigger Banner */}
      <div className="p-3 border-t border-slate-100">
        <button
          onClick={() => setAiAssistantOpen(true)}
          className={`w-full flex items-center gap-2.5 p-3 rounded-2xl bg-gradient-to-r from-[#0B4F8C] to-[#1565C0] text-white shadow-md hover:shadow-lg transition-all text-left relative overflow-hidden group ${
            collapsed ? 'justify-center p-2.5' : ''
          }`}
        >
          <div className="absolute -right-3 -top-3 text-white/10 font-black text-4xl select-none pointer-events-none">
            AI
          </div>
          <Sparkles className="w-5 h-5 text-[#D4AF37] shrink-0 animate-pulse" />
          {!collapsed && (
            <div>
              <p className="text-xs font-bold leading-tight flex items-center gap-1">
                <span>RYSA AI Librarian</span>
              </p>
              <p className="text-[10px] text-blue-100/80">Ask anything in natural voice/text</p>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
