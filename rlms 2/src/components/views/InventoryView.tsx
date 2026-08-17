import React, { useState, useMemo } from 'react';
import {
  Layers,
  MapPin,
  Search,
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Power,
  CheckCircle2,
  AlertTriangle,
  X,
  Sparkles,
  Filter,
  BarChart3,
  Grid,
  List,
  Building2,
  Maximize2,
  ExternalLink,
  Info,
  Archive,
  BookMarked,
  ArrowRight,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Shelf, ShelfStatus, Book } from '../../types';
import { BookCover } from '../common/BookCover';

export const InventoryView: React.FC = () => {
  const {
    shelves,
    books,
    addShelf,
    updateShelf,
    toggleShelfStatus,
    deactivateShelf,
    activateShelf,
    deleteShelf,
    setActiveView,
  } = useLibrary();

  // Active sub-tab
  const [activeTab, setActiveTab] = useState<'map' | 'directory' | 'inventory'>('map');

  // Floor Map Selection
  const [selectedFloor, setSelectedFloor] = useState<string>('ALL');
  const [selectedSection, setSelectedSection] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Inactive'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected shelf for inspection
  const [selectedShelfId, setSelectedShelfId] = useState<string | null>(null);

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingShelf, setEditingShelf] = useState<Shelf | null>(null);
  const [deleteConfirmShelf, setDeleteConfirmShelf] = useState<Shelf | null>(null);
  const [deactivationPrompt, setDeactivationPrompt] = useState<{
    shelf: Shelf;
    bookCount: number;
  } | null>(null);

  // Notification / Feedback banner
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Shelf Form State
  const [formData, setFormData] = useState<{
    name: string;
    code: string;
    floor: string;
    section: string;
    description: string;
    status: ShelfStatus;
    capacity: number;
  }>({
    name: '',
    code: '',
    floor: 'Ground Floor',
    section: 'Technology',
    description: '',
    status: 'Active',
    capacity: 100,
  });

  // Distinct floors and sections from shelves or standard options
  const defaultFloors = ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor', 'Mezzanine', 'Basement'];
  const distinctFloors = useMemo(() => {
    const fromShelves = shelves.map((s) => s.floor).filter(Boolean);
    const combined = Array.from(new Set([...fromShelves, ...defaultFloors]));
    return combined;
  }, [shelves]);

  const defaultSections = [
    'Technology',
    'Computer Science',
    'Natural Sciences',
    'Literature & Arts',
    'Business & Economics',
    'Social Sciences',
    'Reference & Law',
    'Periodicals & Journals',
    'General Works',
  ];
  const distinctSections = useMemo(() => {
    const fromShelves = shelves.map((s) => s.section).filter(Boolean);
    return Array.from(new Set([...fromShelves, ...defaultSections]));
  }, [shelves]);

  // Filtered Shelves
  const filteredShelves = useMemo(() => {
    return shelves.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.floor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.section.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.description && s.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesFloor = selectedFloor === 'ALL' || s.floor === selectedFloor;
      const matchesSection = selectedSection === 'ALL' || s.section === selectedSection;
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;

      return matchesSearch && matchesFloor && matchesSection && matchesStatus;
    });
  }, [shelves, searchQuery, selectedFloor, selectedSection, statusFilter]);

  // Current active inspected shelf
  const activeInspectedShelf = useMemo(() => {
    if (selectedShelfId) {
      return shelves.find((s) => s.id === selectedShelfId) || null;
    }
    return filteredShelves[0] || shelves[0] || null;
  }, [selectedShelfId, filteredShelves, shelves]);

  // Calculate book stats for a shelf
  const getShelfMetrics = (shelf: Shelf) => {
    const assignedBooks = books.filter(
      (b) => b.shelfId === shelf.id || (!b.shelfId && b.shelfNumber.toLowerCase() === shelf.code.toLowerCase())
    );
    const totalTitles = assignedBooks.length;
    const totalCopies = assignedBooks.reduce((acc, b) => acc + (b.totalCopies || 0), 0);
    const availableCopies = assignedBooks.reduce((acc, b) => acc + (b.availableCopies || 0), 0);
    const borrowedCopies = totalCopies - availableCopies;
    const capacity = shelf.capacity || 100;
    const utilization = Math.min(100, Math.round((totalCopies / capacity) * 100));

    return {
      assignedBooks,
      totalTitles,
      totalCopies,
      availableCopies,
      borrowedCopies,
      capacity,
      utilization,
    };
  };

  // Overall Inventory Stats
  const globalStats = useMemo(() => {
    const totalShelves = shelves.length;
    const activeShelvesCount = shelves.filter((s) => s.status === 'Active').length;
    const inactiveShelvesCount = shelves.filter((s) => s.status === 'Inactive').length;
    const totalCapacity = shelves.reduce((acc, s) => acc + (s.capacity || 100), 0);
    const totalAssignedCopies = books.reduce((acc, b) => acc + (b.totalCopies || 0), 0);
    const totalAvailableCopies = books.reduce((acc, b) => acc + (b.availableCopies || 0), 0);
    const totalBorrowedCopies = totalAssignedCopies - totalAvailableCopies;
    const overallUtilization = totalCapacity > 0 ? Math.round((totalAssignedCopies / totalCapacity) * 100) : 0;

    return {
      totalShelves,
      activeShelvesCount,
      inactiveShelvesCount,
      totalCapacity,
      totalAssignedCopies,
      totalAvailableCopies,
      totalBorrowedCopies,
      overallUtilization,
    };
  }, [shelves, books]);

  // Form Handlers
  const handleOpenCreateModal = () => {
    setFormData({
      name: '',
      code: '',
      floor: selectedFloor !== 'ALL' ? selectedFloor : 'Ground Floor',
      section: selectedSection !== 'ALL' ? selectedSection : 'Technology',
      description: '',
      status: 'Active',
      capacity: 100,
    });
    setEditingShelf(null);
    setCreateModalOpen(true);
  };

  const handleOpenEditModal = (shelf: Shelf) => {
    setEditingShelf(shelf);
    setFormData({
      name: shelf.name,
      code: shelf.code,
      floor: shelf.floor,
      section: shelf.section,
      description: shelf.description || '',
      status: shelf.status,
      capacity: shelf.capacity || 100,
    });
    setCreateModalOpen(true);
  };

  const handleSaveShelf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) {
      setFeedback({ type: 'error', message: 'Shelf Name and Shelf Code are required.' });
      return;
    }

    // Check duplicate code
    const duplicate = shelves.find(
      (s) =>
        s.code.toLowerCase() === formData.code.trim().toLowerCase() &&
        (!editingShelf || s.id !== editingShelf.id)
    );
    if (duplicate) {
      setFeedback({
        type: 'error',
        message: `A shelf with code "${formData.code.toUpperCase()}" already exists (${duplicate.name}). Please use a unique shelf code.`,
      });
      return;
    }

    try {
      if (editingShelf) {
        await updateShelf(editingShelf.id, formData);
        setFeedback({
          type: 'success',
          message: `Shelf "${formData.code.toUpperCase()} — ${formData.name}" successfully updated!`,
        });
      } else {
        const created = await addShelf(formData);
        setSelectedShelfId(created.id);
        setFeedback({
          type: 'success',
          message: `Shelf "${created.code} — ${created.name}" created and immediately available in Book Catalog!`,
        });
      }
      setCreateModalOpen(false);
      setEditingShelf(null);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Failed to save shelf record.' });
    }
  };

  const handleDeleteClick = (shelf: Shelf) => {
    const metrics = getShelfMetrics(shelf);
    if (metrics.totalTitles > 0 || metrics.totalCopies > 0) {
      // Shelf contains books -> Block permanent deletion & prompt deactivation
      setDeactivationPrompt({ shelf, bookCount: metrics.totalTitles });
    } else {
      // 0 books -> show delete confirmation
      setDeleteConfirmShelf(shelf);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmShelf) return;
    const res = await deleteShelf(deleteConfirmShelf.id);
    if (res.success) {
      setFeedback({ type: 'success', message: res.message });
      if (selectedShelfId === deleteConfirmShelf.id) {
        setSelectedShelfId(null);
      }
    } else {
      setFeedback({ type: 'error', message: res.message });
    }
    setDeleteConfirmShelf(null);
  };

  const handleConfirmDeactivation = async (shelf: Shelf) => {
    await deactivateShelf(shelf.id);
    setFeedback({
      type: 'info',
      message: `Shelf "${shelf.code} — ${shelf.name}" has been deactivated. It remains associated with existing books but will not appear for new book additions.`,
    });
    setDeactivationPrompt(null);
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback Alert */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-semibold shadow-xs animate-in fade-in ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300'
              : feedback.type === 'error'
              ? 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-800 dark:text-red-300'
              : 'bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 text-blue-800 dark:text-blue-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : feedback.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Top Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Floor Map &amp; Shelf Inventory
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Centralized physical shelf repository, 2D floor plans, capacity utilization, and catalog links
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Sub-tab Switcher */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setActiveTab('map')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'map'
                  ? 'bg-white dark:bg-slate-700 text-[#0B4F8C] dark:text-blue-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Interactive Map</span>
            </button>
            <button
              onClick={() => setActiveTab('directory')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'directory'
                  ? 'bg-white dark:bg-slate-700 text-[#0B4F8C] dark:text-blue-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Shelf Directory ({shelves.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'inventory'
                  ? 'bg-white dark:bg-slate-700 text-[#0B4F8C] dark:text-blue-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Shelf Inspection</span>
            </button>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#0B4F8C] hover:bg-[#083C6C] text-white text-xs font-extrabold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Shelf</span>
          </button>
        </div>
      </div>

      {/* Global Overview KPI Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Shelves</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-slate-900 dark:text-white">{globalStats.totalShelves}</span>
            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              {globalStats.activeShelvesCount} Active
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Inactive Shelves</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-amber-600 dark:text-amber-400">
              {globalStats.inactiveShelvesCount}
            </span>
            <span className="text-[10px] text-slate-400">Archived</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Storage Capacity</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-slate-900 dark:text-white">{globalStats.totalCapacity}</span>
            <span className="text-[10px] text-slate-400">Max Copies</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Placed Copies</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-[#0B4F8C] dark:text-blue-400">
              {globalStats.totalAssignedCopies}
            </span>
            <span className="text-[10px] text-slate-400">In Shelves</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Available Copies</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
              {globalStats.totalAvailableCopies}
            </span>
            <span className="text-[10px] text-slate-400">On Shelves</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Shelf Utilization</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-purple-600 dark:text-purple-400">
              {globalStats.overallUtilization}%
            </span>
            <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-purple-600 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, globalStats.overallUtilization)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Filter & Search Toolbar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search shelves by name, code, floor, section..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-[#0B4F8C] outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          {/* Floor filter */}
          <select
            value={selectedFloor}
            onChange={(e) => setSelectedFloor(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-hidden"
          >
            <option value="ALL">All Floors</option>
            {distinctFloors.map((fl) => (
              <option key={fl} value={fl}>
                {fl}
              </option>
            ))}
          </select>

          {/* Section filter */}
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-hidden"
          >
            <option value="ALL">All Sections</option>
            {distinctSections.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-hidden"
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active Shelves</option>
            <option value="Inactive">Inactive Shelves</option>
          </select>
        </div>
      </div>

      {/* Zero Shelves State */}
      {shelves.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300 flex items-center justify-center mx-auto">
            <Layers className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">No Library Shelves Created Yet</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Create your first shelf location (e.g. CS-01, ENG-01) with floor, section, and capacity. Once created here, it will automatically become available when adding books to the catalog.
            </p>
          </div>
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Shelf</span>
          </button>
        </div>
      ) : activeTab === 'map' ? (
        /* ================= 1. INTERACTIVE 2D FLOOR MAP TAB ================= */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Floor Plan Canvas */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  Floor Plan &amp; Spatial Rack Layout
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select a rack node to inspect allocated titles, available copies, and physical capacity
                </p>
              </div>

              {/* Floor Switcher Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                {distinctFloors.map((fl) => {
                  const countOnFloor = shelves.filter((s) => s.floor === fl).length;
                  const isCurrent = (selectedFloor === 'ALL' && fl === 'Ground Floor') || selectedFloor === fl;
                  return (
                    <button
                      key={fl}
                      onClick={() => setSelectedFloor(fl)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                        isCurrent
                          ? 'bg-[#0B4F8C] text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {fl} <span className="opacity-70 text-[10px]">({countOnFloor})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Map Area Grid */}
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/80 min-h-[420px] relative overflow-hidden">
              {/* Floor Plan Header Marker */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    {selectedFloor === 'ALL' ? 'Ground Floor (Default View)' : selectedFloor}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-md bg-emerald-500" />
                    <span>&lt;75% Capacity</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-md bg-amber-500" />
                    <span>75-90% Capacity</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-md bg-red-500" />
                    <span>&gt;90% Near Full</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-md bg-slate-400" />
                    <span>Inactive</span>
                  </div>
                </div>
              </div>

              {/* Racks Layout */}
              {filteredShelves.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    No shelves match the selected filters on this floor.
                  </p>
                  <button
                    onClick={handleOpenCreateModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B4F8C] text-white text-xs font-bold hover:bg-[#083c6c] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Shelf on this Floor
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredShelves.map((sh) => {
                    const metrics = getShelfMetrics(sh);
                    const isSelected = activeInspectedShelf?.id === sh.id;

                    const statusColor =
                      sh.status === 'Inactive'
                        ? 'border-slate-300 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/80 opacity-70'
                        : metrics.utilization > 90
                        ? 'border-red-400 dark:border-red-800/80 bg-red-50/50 dark:bg-red-950/20'
                        : metrics.utilization > 75
                        ? 'border-amber-400 dark:border-amber-800/80 bg-amber-50/50 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900';

                    return (
                      <div
                        key={sh.id}
                        onClick={() => setSelectedShelfId(sh.id)}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer shadow-xs hover:shadow-md relative overflow-hidden flex flex-col justify-between group ${statusColor} ${
                          isSelected
                            ? 'ring-2 ring-[#0B4F8C] border-[#0B4F8C] dark:border-blue-400 scale-[1.02]'
                            : ''
                        }`}
                      >
                        {/* Status Badge */}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <span className="font-mono font-black text-sm text-slate-900 dark:text-white group-hover:text-[#0B4F8C] dark:group-hover:text-blue-300 transition-colors">
                              {sh.code}
                            </span>
                            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                              {sh.name}
                            </h4>
                          </div>

                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide ${
                              sh.status === 'Active'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {sh.status}
                          </span>
                        </div>

                        {/* Location Details */}
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5 mb-3">
                          <p className="line-clamp-1">📍 {sh.floor} • {sh.section}</p>
                          {sh.description && <p className="italic text-[10px] text-slate-400 line-clamp-1">{sh.description}</p>}
                        </div>

                        {/* Capacity Utilization Bar */}
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            <span>{metrics.totalTitles} Titles ({metrics.totalCopies} Copies)</span>
                            <span>{metrics.utilization}% Full</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                sh.status === 'Inactive'
                                  ? 'bg-slate-400'
                                  : metrics.utilization > 90
                                  ? 'bg-red-500'
                                  : metrics.utilization > 75
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${metrics.utilization}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quick Inspector Sidecard */}
          <div className="lg:col-span-4 space-y-4">
            {activeInspectedShelf ? (
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
                {/* Header info */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-[#0B4F8C] via-[#083C6C] to-[#1565C0] text-white shadow-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                      Shelf Details
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        activeInspectedShelf.status === 'Active'
                          ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30'
                          : 'bg-amber-400/20 text-amber-200 border border-amber-400/30'
                      }`}
                    >
                      {activeInspectedShelf.status}
                    </span>
                  </div>

                  <h3 className="text-xl font-black tracking-tight">{activeInspectedShelf.code} — {activeInspectedShelf.name}</h3>
                  <p className="text-xs text-blue-100 mt-1">
                    {activeInspectedShelf.floor} • Section {activeInspectedShelf.section}
                  </p>
                  {activeInspectedShelf.description && (
                    <p className="text-[11px] text-blue-200/80 mt-2 italic bg-black/15 p-2 rounded-xl">
                      {activeInspectedShelf.description}
                    </p>
                  )}
                </div>

                {/* Metrics Breakdown */}
                {(() => {
                  const m = getShelfMetrics(activeInspectedShelf);
                  return (
                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Titles</span>
                          <span className="text-sm font-black text-slate-900 dark:text-white">{m.totalTitles}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/40">
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-bold block">Available</span>
                          <span className="text-sm font-black text-emerald-700 dark:text-emerald-300">{m.availableCopies}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-800/40">
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 uppercase font-bold block">Borrowed</span>
                          <span className="text-sm font-black text-amber-700 dark:text-amber-300">{m.borrowedCopies}</span>
                        </div>
                      </div>

                      {/* Management Action Buttons */}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => handleOpenEditModal(activeInspectedShelf)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950 text-slate-700 dark:text-slate-200 hover:text-[#0B4F8C] text-xs font-bold transition-colors border border-slate-200 dark:border-slate-700"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit Shelf</span>
                        </button>

                        <button
                          onClick={() =>
                            activeInspectedShelf.status === 'Active'
                              ? deactivateShelf(activeInspectedShelf.id)
                              : activateShelf(activeInspectedShelf.id)
                          }
                          className={`py-2 px-3 rounded-xl text-xs font-bold transition-colors border ${
                            activeInspectedShelf.status === 'Active'
                              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:bg-amber-100'
                              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100'
                          }`}
                          title={activeInspectedShelf.status === 'Active' ? 'Deactivate Shelf' : 'Activate Shelf'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteClick(activeInspectedShelf)}
                          className="py-2 px-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 hover:bg-red-100 text-xs font-bold transition-colors"
                          title="Delete Shelf"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Books on this Shelf list */}
                      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                            Books Placed on Shelf ({m.assignedBooks.length})
                          </h4>
                          <button
                            onClick={() => setActiveTab('inventory')}
                            className="text-[11px] text-[#0B4F8C] dark:text-blue-400 font-bold hover:underline"
                          >
                            Full Inspection &rarr;
                          </button>
                        </div>

                        {m.assignedBooks.length === 0 ? (
                          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-center text-xs text-slate-400">
                            No books currently placed on this shelf.
                          </div>
                        ) : (
                          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                            {m.assignedBooks.slice(0, 5).map((bk) => (
                              <div
                                key={bk.id}
                                className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5 bg-slate-50/50 dark:bg-slate-800/30 hover:border-[#0B4F8C] transition-colors"
                              >
                                <BookCover
                                  coverUrl={bk.coverUrl}
                                  title={bk.title}
                                  author={bk.author}
                                  category={bk.category}
                                  className="w-7 h-10 shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{bk.title}</p>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{bk.author}</p>
                                </div>
                                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                                  {bk.availableCopies}/{bk.totalCopies} avail
                                </span>
                              </div>
                            ))}
                            {m.assignedBooks.length > 5 && (
                              <p className="text-center text-[10px] text-slate-400 pt-1">
                                + {m.assignedBooks.length - 5} more books on this shelf
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center text-slate-400 space-y-2">
                <MapPin className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-semibold">Select any shelf rack on the floor map to inspect details.</p>
              </div>
            )}
          </div>
        </div>
      ) : activeTab === 'directory' ? (
        /* ================= 2. SHELF MANAGEMENT DIRECTORY TAB ================= */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <List className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                Library Shelf Master Directory
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Centralized registry of all physical shelf records linked to the Book Catalog
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
              {filteredShelves.length} Shelves listed
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] bg-slate-50 dark:bg-slate-800/50">
                  <th className="py-3.5 px-4">Shelf Code &amp; Name</th>
                  <th className="py-3.5 px-4">Floor &amp; Section</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Book Titles</th>
                  <th className="py-3.5 px-4">Copies (Avail / Total)</th>
                  <th className="py-3.5 px-4">Capacity Utilization</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredShelves.map((sh) => {
                  const m = getShelfMetrics(sh);
                  return (
                    <tr
                      key={sh.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 font-mono font-black flex items-center justify-center text-xs shrink-0">
                            {sh.code}
                          </span>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white text-xs">{sh.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{sh.id}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-800 dark:text-slate-200">{sh.floor}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{sh.section}</p>
                      </td>

                      <td className="py-3.5 px-4 max-w-xs truncate text-slate-500 dark:text-slate-400">
                        {sh.description || '—'}
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                        {m.totalTitles} Titles
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                          {m.availableCopies}
                        </span>{' '}
                        <span className="text-slate-400">/ {m.totalCopies}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="w-28 space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 dark:text-slate-300">
                            <span>{m.utilization}%</span>
                            <span className="text-slate-400">{m.totalCopies}/{sh.capacity}</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                sh.status === 'Inactive'
                                  ? 'bg-slate-400'
                                  : m.utilization > 90
                                  ? 'bg-red-500'
                                  : m.utilization > 75
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${m.utilization}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            sh.status === 'Active'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {sh.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setSelectedShelfId(sh.id);
                              setActiveTab('inventory');
                            }}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                            title="Inspect Books on Shelf"
                          >
                            <BookOpen className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenEditModal(sh)}
                            className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950 text-[#0B4F8C] dark:text-blue-400"
                            title="Edit Shelf"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() =>
                              sh.status === 'Active' ? deactivateShelf(sh.id) : activateShelf(sh.id)
                            }
                            className={`p-1.5 rounded-lg transition-colors ${
                              sh.status === 'Active'
                                ? 'hover:bg-amber-50 dark:hover:bg-amber-950 text-amber-600'
                                : 'hover:bg-emerald-50 dark:hover:bg-emerald-950 text-emerald-600'
                            }`}
                            title={sh.status === 'Active' ? 'Deactivate Shelf' : 'Activate Shelf'}
                          >
                            <Power className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDeleteClick(sh)}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-red-600"
                            title="Delete Shelf"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ================= 3. SHELF INVENTORY INSPECTION & ALLOCATION TAB ================= */
        <div className="space-y-6">
          {activeInspectedShelf ? (
            <div className="space-y-6">
              {/* Detailed Shelf Banner Card */}
              {(() => {
                const m = getShelfMetrics(activeInspectedShelf);
                return (
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center font-mono font-black text-base shadow-sm">
                          {activeInspectedShelf.code}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-xl font-black text-slate-900 dark:text-white">
                              {activeInspectedShelf.name}
                            </h2>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                                activeInspectedShelf.status === 'Active'
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {activeInspectedShelf.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            📍 Location: <strong className="text-slate-700 dark:text-slate-200">{activeInspectedShelf.floor}</strong> • Section: <strong className="text-slate-700 dark:text-slate-200">{activeInspectedShelf.section}</strong>
                          </p>
                          {activeInspectedShelf.description && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 italic">
                              "{activeInspectedShelf.description}"
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => handleOpenEditModal(activeInspectedShelf)}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit Details</span>
                        </button>
                        <button
                          onClick={() =>
                            activeInspectedShelf.status === 'Active'
                              ? deactivateShelf(activeInspectedShelf.id)
                              : activateShelf(activeInspectedShelf.id)
                          }
                          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                            activeInspectedShelf.status === 'Active'
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100'
                              : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                          <span>{activeInspectedShelf.status === 'Active' ? 'Deactivate Shelf' : 'Activate Shelf'}</span>
                        </button>
                        <button
                          onClick={() => handleDeleteClick(activeInspectedShelf)}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100 text-xs font-bold transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    {/* Shelf Inventory Metrics Summary */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Book Titles</p>
                        <p className="text-xl font-black text-slate-900 dark:text-white mt-1">{m.totalTitles}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Copies Assigned</p>
                        <p className="text-xl font-black text-[#0B4F8C] dark:text-blue-400 mt-1">{m.totalCopies}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/40">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Available Copies</p>
                        <p className="text-xl font-black text-emerald-700 dark:text-emerald-300 mt-1">{m.availableCopies}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-800/40">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Borrowed Copies</p>
                        <p className="text-xl font-black text-amber-700 dark:text-amber-300 mt-1">{m.borrowedCopies}</p>
                      </div>
                    </div>

                    {/* Book List Grid */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                          Books Assigned to this Shelf ({m.assignedBooks.length} Titles)
                        </h3>
                        <button
                          onClick={() => setActiveView('books')}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0B4F8C] dark:text-blue-400 hover:underline"
                        >
                          <span>Open Full Book Catalog</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {m.assignedBooks.length === 0 ? (
                        <div className="p-12 text-center bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
                          <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
                          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            No books are currently assigned to shelf {activeInspectedShelf.code}.
                          </p>
                          <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                            Go to Books Catalog &rarr; Add Book or Edit Book, and select "{activeInspectedShelf.code} — {activeInspectedShelf.name}" as the assigned shelf.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {m.assignedBooks.map((bk) => (
                            <div
                              key={bk.id}
                              className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-[#0B4F8C] transition-all flex gap-3.5"
                            >
                              <BookCover
                                coverUrl={bk.coverUrl}
                                title={bk.title}
                                author={bk.author}
                                category={bk.category}
                                className="w-12 h-16 shrink-0"
                              />
                              <div className="min-w-0 flex-1 flex flex-col justify-between">
                                <div>
                                  <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">{bk.title}</h4>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1">{bk.author}</p>
                                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                                    {bk.category}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-[10px] font-mono pt-2 border-t border-slate-200 dark:border-slate-700">
                                  <span className="text-slate-400">ISBN: {bk.isbn}</span>
                                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                    {bk.availableCopies}/{bk.totalCopies} avail
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-2">
              <p className="text-xs text-slate-500">Please select a shelf from the Directory or Floor Map to inspect.</p>
            </div>
          )}
        </div>
      )}

      {/* ================= MODAL: CREATE / EDIT SHELF ================= */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 bg-[#0B4F8C] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5" />
                <h2 className="text-base font-bold">
                  {editingShelf ? 'Edit Shelf Location' : 'Create New Library Shelf'}
                </h2>
              </div>
              <button
                onClick={() => {
                  setCreateModalOpen(false);
                  setEditingShelf(null);
                }}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveShelf} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Shelf Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Shelf Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Computer Science, African Literature, Physics"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#0B4F8C]"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Descriptive title of subject area or collection placed on this shelf
                  </p>
                </div>

                {/* Shelf Code/ID */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Shelf Code / ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CS-01, ENG-02, REF-01"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>

                {/* Floor */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Floor Location *
                  </label>
                  <select
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-hidden focus:border-[#0B4F8C]"
                  >
                    {distinctFloors.map((fl) => (
                      <option key={fl} value={fl}>
                        {fl}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Section / Area */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Section / Area *
                  </label>
                  <select
                    value={formData.section}
                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-hidden focus:border-[#0B4F8C]"
                  >
                    {distinctSections.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Capacity */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Max Capacity (Copies)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({ ...formData, capacity: parseInt(e.target.value) || 100 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>

                {/* Status */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Shelf Status *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label
                      className={`p-3 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition-all ${
                        formData.status === 'Active'
                          ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="status"
                        checked={formData.status === 'Active'}
                        onChange={() => setFormData({ ...formData, status: 'Active' })}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">Active</p>
                        <p className="text-[10px] text-slate-500">Available for new book catalog assignments</p>
                      </div>
                    </label>

                    <label
                      className={`p-3 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition-all ${
                        formData.status === 'Inactive'
                          ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/30'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="status"
                        checked={formData.status === 'Inactive'}
                        onChange={() => setFormData({ ...formData, status: 'Inactive' })}
                        className="text-amber-600 focus:ring-amber-500"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">Inactive</p>
                        <p className="text-[10px] text-slate-500">Preserved in records, hidden from new additions</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Shelf Description / Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Computing hardware, algorithms, AI textbooks, and journals"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setCreateModalOpen(false);
                    setEditingShelf(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-sm transition-all"
                >
                  {editingShelf ? 'Save Changes' : 'Create Shelf'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: DEACTIVATION PROMPT (WHEN SHELF HAS BOOKS) ================= */}
      {deactivationPrompt && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Shelf Contains Assigned Books
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                This shelf currently contains{' '}
                <strong className="text-slate-900 dark:text-white font-bold">
                  {deactivationPrompt.bookCount} book
                  {deactivationPrompt.bookCount === 1 ? '' : 's'}
                </strong>{' '}
                and cannot be permanently deleted. You can deactivate it instead.
              </p>
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-left text-[11px] text-amber-900 dark:text-amber-200 space-y-1">
                <p>• Remains visible in historical records &amp; inventory</p>
                <p>• Existing books remain linked to shelf {deactivationPrompt.shelf.code}</p>
                <p>• Shelf will not appear as an option when adding new books</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeactivationPrompt(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDeactivation(deactivationPrompt.shelf)}
                className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold shadow-sm transition-all"
              >
                Deactivate Shelf
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: PERMANENT DELETE CONFIRMATION (EMPTY SHELF) ================= */}
      {deleteConfirmShelf && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Delete Empty Shelf Record?
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Are you sure you want to permanently remove shelf{' '}
                <strong className="text-slate-900 dark:text-white font-bold">
                  {deleteConfirmShelf.code} — {deleteConfirmShelf.name}
                </strong>
                ? This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmShelf(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold shadow-sm transition-all"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
