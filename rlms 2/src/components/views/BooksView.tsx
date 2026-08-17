import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  Filter,
  Grid,
  List,
  QrCode,
  Edit2,
  Trash2,
  BookOpenCheck,
  CheckCircle2,
  X,
  Upload,
  Download,
  Eye,
  Printer,
  Sparkles,
  WifiOff,
  Database,
  HardDrive,
  RefreshCw,
  Info,
  AlertTriangle,
  Layers,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Book, BookCondition, BookStatus, Shelf } from '../../types';
import { BookCover } from '../common/BookCover';

export const BooksView: React.FC = () => {
  const {
    books,
    addBook,
    updateBook,
    deleteBook,
    categories,
    shelves,
    setQuickIssueModalOpen,
    setActiveView,
    currentUser,
    isOnline,
    offlineCatalogCount,
    lastCatalogSync,
    refreshOfflineCatalogCache,
  } = useLibrary();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedShelfFilter, setSelectedShelfFilter] = useState<string>('ALL');
  const [selectedCondition, setSelectedCondition] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [isRefreshingCache, setIsRefreshingCache] = useState(false);
  const [offlineActionNotice, setOfflineActionNotice] = useState<string | null>(null);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [barcodeModalBook, setBarcodeModalBook] = useState<Book | null>(null);

  // Active shelves for new book dropdown
  const activeShelves = useMemo(() => shelves.filter((s) => s.status === 'Active'), [shelves]);

  // Form State
  const [formData, setFormData] = useState<{
    title: string;
    subtitle: string;
    author: string;
    publisher: string;
    category: string;
    shelfId: string;
    shelfNumber: string;
    shelfSection?: string;
    shelfFloor?: string;
    isbn: string;
    barcode: string;
    qrCode: string;
    edition: string;
    language: string;
    pages: number;
    publicationYear: number;
    description: string;
    totalCopies: number;
    availableCopies: number;
    condition: BookCondition;
    status: BookStatus;
    coverUrl: string;
  }>({
    title: '',
    subtitle: '',
    author: '',
    publisher: '',
    category: categories[0]?.name || 'Computer Science & IT',
    shelfId: activeShelves[0]?.id || '',
    shelfNumber: activeShelves[0]?.code || '',
    shelfSection: activeShelves[0]?.section || '',
    shelfFloor: activeShelves[0]?.floor || '',
    isbn: '',
    barcode: '',
    qrCode: '',
    edition: '1st Edition',
    language: 'English',
    pages: 300,
    publicationYear: 2025,
    description: '',
    totalCopies: 5,
    availableCopies: 5,
    condition: 'New',
    status: 'Available',
    coverUrl: '',
  });

  const filteredBooks = useMemo(() => {
    return books.filter((b) => {
      const matchesSearch =
        b.title.toLowerCase().includes(search.toLowerCase()) ||
        b.author.toLowerCase().includes(search.toLowerCase()) ||
        b.isbn.includes(search) ||
        b.barcode.includes(search) ||
        b.shelfNumber.toLowerCase().includes(search.toLowerCase());

      const matchesCategory = selectedCategory === 'ALL' || b.category === selectedCategory;
      const matchesCondition = selectedCondition === 'ALL' || b.condition === selectedCondition;
      const matchesShelf =
        selectedShelfFilter === 'ALL' ||
        b.shelfId === selectedShelfFilter ||
        b.shelfNumber.toLowerCase() === selectedShelfFilter.toLowerCase();

      return matchesSearch && matchesCategory && matchesCondition && matchesShelf;
    });
  }, [books, search, selectedCategory, selectedCondition, selectedShelfFilter]);

  const handleOpenAddModal = () => {
    const randomIsbn = `978-013${Math.floor(1000000 + Math.random() * 9000000)}`;
    const firstShelf = activeShelves[0];

    setFormData({
      title: '',
      subtitle: '',
      author: '',
      publisher: '',
      category: categories[0]?.name || 'Computer Science & IT',
      shelfId: firstShelf?.id || '',
      shelfNumber: firstShelf?.code || '',
      shelfSection: firstShelf?.section || '',
      shelfFloor: firstShelf?.floor || '',
      isbn: randomIsbn,
      barcode: randomIsbn.replace(/-/g, ''),
      qrCode: `RLMS-BK-${Date.now().toString().slice(-4)}`,
      edition: '1st Edition',
      language: 'English',
      pages: 320,
      publicationYear: 2025,
      description: '',
      totalCopies: 5,
      availableCopies: 5,
      condition: 'New',
      status: 'Available',
      coverUrl: '',
    });
    setEditingBook(null);
    setAddModalOpen(true);
  };

  const handleShelfChange = (shelfId: string) => {
    const selected = shelves.find((s) => s.id === shelfId);
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        shelfId: selected.id,
        shelfNumber: selected.code,
        shelfSection: selected.section,
        shelfFloor: selected.floor,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        shelfId: '',
        shelfNumber: '',
        shelfSection: '',
        shelfFloor: '',
      }));
    }
  };

  const handleSubmitBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBook) {
      updateBook(editingBook.id, formData);
      setEditingBook(null);
    } else {
      addBook(formData);
      setAddModalOpen(false);
    }
  };

  const handleEditBookClick = (book: Book) => {
    setEditingBook(book);
    // Find matching shelf
    const matchedShelf =
      shelves.find((s) => s.id === book.shelfId) ||
      shelves.find((s) => s.code.toLowerCase() === book.shelfNumber.toLowerCase());

    setFormData({
      title: book.title,
      subtitle: book.subtitle || '',
      author: book.author,
      publisher: book.publisher,
      category: book.category,
      shelfId: matchedShelf?.id || book.shelfId || '',
      shelfNumber: matchedShelf?.code || book.shelfNumber,
      shelfSection: matchedShelf?.section || book.shelfSection || '',
      shelfFloor: matchedShelf?.floor || book.shelfFloor || '',
      isbn: book.isbn,
      barcode: book.barcode,
      qrCode: book.qrCode,
      edition: book.edition || '1st Edition',
      language: book.language,
      pages: book.pages,
      publicationYear: book.publicationYear,
      description: book.description,
      totalCopies: book.totalCopies,
      availableCopies: book.availableCopies,
      condition: book.condition,
      status: book.status,
      coverUrl: book.coverUrl,
    });
  };

  const exportCSV = () => {
    const headers = ['Title', 'Author', 'ISBN', 'Category', 'Shelf Code', 'Total Copies', 'Available Copies', 'Condition'];
    const rows = books.map((b) => [
      `"${b.title}"`,
      `"${b.author}"`,
      b.isbn,
      `"${b.category}"`,
      b.shelfNumber,
      b.totalCopies,
      b.availableCopies,
      b.condition,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `RLMS_Books_Catalog_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleManualCacheRefresh = async () => {
    setIsRefreshingCache(true);
    try {
      await refreshOfflineCatalogCache();
    } finally {
      setTimeout(() => setIsRefreshingCache(false), 600);
    }
  };

  const handleOfflineGuard = (actionName: string, executeAction: () => void) => {
    if (!isOnline) {
      setOfflineActionNotice(
        `"${actionName}" requires an active internet connection to synchronize with the cloud database. You can continue searching, inspecting barcodes, and browsing all cached book records offline.`
      );
      return;
    }
    executeAction();
  };

  // Helper to get shelf info for a book
  const getBookShelfDisplay = (book: Book) => {
    const shelf =
      shelves.find((s) => s.id === book.shelfId) ||
      shelves.find((s) => s.code.toLowerCase() === book.shelfNumber.toLowerCase());
    return {
      code: shelf ? shelf.code : book.shelfNumber,
      name: shelf ? shelf.name : '',
      floor: shelf ? shelf.floor : book.shelfFloor || '',
      section: shelf ? shelf.section : book.shelfSection || '',
      status: shelf ? shelf.status : 'Active',
    };
  };

  // Shelves available for the edit form (include currently assigned shelf even if inactive)
  const formShelfOptions = useMemo(() => {
    if (!editingBook) {
      return activeShelves;
    }
    const currentShelfId = formData.shelfId;
    const currentShelf = shelves.find((s) => s.id === currentShelfId);
    if (currentShelf && currentShelf.status === 'Inactive') {
      return [currentShelf, ...activeShelves];
    }
    return activeShelves;
  }, [editingBook, activeShelves, formData.shelfId, shelves]);

  return (
    <div className="space-y-6">
      {/* Offline Notice Banner if disconnected */}
      {!isOnline && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3 text-xs font-semibold">
          <div className="flex items-center gap-2.5">
            <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>Offline Mode Active:</strong> Instant search and catalog browsing powered by {offlineCatalogCount} local IndexedDB book records.
            </span>
          </div>
          <span className="text-[10px] opacity-75 font-mono">Last Synced: {lastCatalogSync || 'Just now'}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#0B4F8C] dark:text-blue-400" />
              Book Inventory &amp; Shelf Assignments
            </h1>
            {isOnline && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                Live Cloud Sync
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage {books.length} unique book titles, physical copies, barcodes, and floor shelf locations
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isOnline && (
            <button
              onClick={handleManualCacheRefresh}
              disabled={isRefreshingCache}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all border border-slate-200 dark:border-slate-700 disabled:opacity-50"
              title="Manually refresh IndexedDB catalog snapshot"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingCache ? 'animate-spin text-[#0B4F8C]' : ''}`} />
              <span className="hidden md:inline">Sync Offline DB</span>
            </button>
          )}

          <button
            onClick={() => setActiveView('inventory')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 text-purple-700 dark:text-purple-300 text-xs font-bold transition-all border border-purple-200 dark:border-purple-800"
          >
            <Layers className="w-4 h-4" />
            <span>Floor Map &amp; Shelves</span>
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all border border-slate-200 dark:border-slate-700"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => handleOfflineGuard('Adding a new book', handleOpenAddModal)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Book</span>
          </button>
        </div>
      </div>

      {/* Filters & View Switcher */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, author, ISBN, barcode, shelf..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-[#0B4F8C] outline-hidden"
          />
        </div>

        {/* Category, Shelf & Condition Dropdowns */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 outline-hidden"
          >
            <option value="ALL">All Categories ({categories.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Shelf Filter */}
          <select
            value={selectedShelfFilter}
            onChange={(e) => setSelectedShelfFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 outline-hidden"
          >
            <option value="ALL">All Shelves ({shelves.length})</option>
            {shelves.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.name} ({s.floor})
              </option>
            ))}
          </select>

          {/* Condition Filter */}
          <select
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 outline-hidden"
          >
            <option value="ALL">All Conditions</option>
            <option value="New">New</option>
            <option value="Good">Good</option>
            <option value="Worn">Worn</option>
            <option value="Damaged">Damaged</option>
          </select>

          {/* Toggle View */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 shadow-xs text-[#0B4F8C] dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === 'table' ? 'bg-white dark:bg-slate-700 shadow-xs text-[#0B4F8C] dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid or Table Display */}
      {filteredBooks.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-[#0B4F8C] dark:text-blue-400 flex items-center justify-center mx-auto">
            <BookOpen className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">No Books Found in Catalog</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              {search || selectedCategory !== 'ALL' || selectedShelfFilter !== 'ALL'
                ? 'No catalog items match your search filters.'
                : 'The library catalog is currently empty. Add your first book entry to get started.'}
            </p>
          </div>
          {!search && selectedCategory === 'ALL' && selectedShelfFilter === 'ALL' && (
            <button
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add First Book to Catalog</span>
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredBooks.map((book) => {
            const shelfDisplay = getBookShelfDisplay(book);
            return (
              <div
                key={book.id}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col group"
              >
                <div className="relative h-48 bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center p-2">
                  <BookCover
                    coverUrl={book.coverUrl}
                    title={book.title}
                    author={book.author}
                    category={book.category}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-80 pointer-events-none" />

                  <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0B4F8C] text-white shadow-xs">
                      {book.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200 backdrop-blur-xs flex items-center gap-1 shadow-xs">
                      <MapPin className="w-2.5 h-2.5 text-purple-600 dark:text-purple-400" />
                      Shelf: {shelfDisplay.code}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        book.availableCopies > 0 ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                      }`}
                    >
                      {book.availableCopies}/{book.totalCopies} Copies Available
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug line-clamp-2">
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{book.author}</p>
                    {shelfDisplay.name && (
                      <p className="text-[10px] text-purple-700 dark:text-purple-300 font-medium mt-1">
                        📍 {shelfDisplay.name} ({shelfDisplay.floor})
                      </p>
                    )}
                  </div>

                  <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1 font-mono pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span>ISBN:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{book.isbn}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Condition:</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{book.condition}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => setBarcodeModalBook(book)}
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                      title="Print Barcode Label"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOfflineGuard('Editing book details', () => handleEditBookClick(book))}
                        className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-950 text-slate-700 dark:text-slate-200 hover:text-[#0B4F8C] transition-colors"
                        title="Edit Book Details"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOfflineGuard('Deleting book', () => deleteBook(book.id))}
                        className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-red-100 dark:hover:bg-red-950 text-slate-700 dark:text-slate-200 hover:text-red-600 transition-colors"
                        title="Delete Book"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] bg-slate-50 dark:bg-slate-800/50">
                  <th className="py-3 px-4">Title &amp; Author</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Assigned Shelf</th>
                  <th className="py-3 px-4">ISBN / Barcode</th>
                  <th className="py-3 px-4">Copies</th>
                  <th className="py-3 px-4">Condition</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredBooks.map((book) => {
                  const shelfDisplay = getBookShelfDisplay(book);
                  return (
                    <tr key={book.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <BookCover
                            coverUrl={book.coverUrl}
                            title={book.title}
                            author={book.author}
                            category={book.category}
                            className="w-8 h-11 shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{book.title}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">{book.author}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700 dark:text-slate-300">{book.category}</td>
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-[#0B4F8C] dark:text-blue-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                          <span>{shelfDisplay.code}</span>
                        </div>
                        {shelfDisplay.name && (
                          <p className="text-[10px] text-slate-400">{shelfDisplay.name} ({shelfDisplay.floor})</p>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">{book.isbn}</td>
                      <td className="py-3 px-4">
                        <span className="font-extrabold text-slate-800 dark:text-slate-200">
                          {book.availableCopies} / {book.totalCopies}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                          {book.condition}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setBarcodeModalBook(book)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                            title="Print Label"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOfflineGuard('Editing book details', () => handleEditBookClick(book))}
                            className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950 text-blue-600 dark:text-blue-400"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOfflineGuard('Deleting book', () => deleteBook(book.id))}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-red-600"
                            title="Delete"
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
      )}

      {/* Add / Edit Book Modal */}
      {(addModalOpen || editingBook) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 bg-[#0B4F8C] text-white flex items-center justify-between">
              <h2 className="text-base font-bold">{editingBook ? 'Edit Book Record' : 'Add New Book to RLMS'}</h2>
              <button
                onClick={() => {
                  setAddModalOpen(false);
                  setEditingBook(null);
                }}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitBook} className="p-6 overflow-y-auto space-y-4">
              {/* No Shelves Warning if none exist */}
              {formShelfOptions.length === 0 && !editingBook && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 space-y-3">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-extrabold text-amber-950 dark:text-amber-100">
                        No shelves have been created yet. Please create a shelf in Floor Map &amp; Inventory before adding this book.
                      </p>
                      <p className="mt-1 text-amber-800 dark:text-amber-300">
                        Shelves define physical locations, floor maps, and storage capacities in the library.
                      </p>
                    </div>
                  </div>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAddModalOpen(false);
                        setActiveView('inventory');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B4F8C] hover:bg-[#083C6C] text-white text-xs font-extrabold shadow-sm transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Create Shelf
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Book Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Author Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-hidden focus:border-[#0B4F8C]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Central Dynamic Shelf Selection */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                      Shelf Location *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAddModalOpen(false);
                        setEditingBook(null);
                        setActiveView('inventory');
                      }}
                      className="text-[10px] text-[#0B4F8C] dark:text-blue-400 font-bold hover:underline"
                    >
                      + Manage Shelves
                    </button>
                  </div>

                  {formShelfOptions.length > 0 ? (
                    <select
                      value={formData.shelfId}
                      required
                      onChange={(e) => handleShelfChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-hidden focus:border-[#0B4F8C]"
                    >
                      <option value="" disabled>Select Shelf Location</option>
                      {formShelfOptions.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} — {s.name} ({s.section} • {s.floor}){s.status === 'Inactive' ? ' (Inactive)' : ''}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 text-xs">
                      No active shelves. Click "Create Shelf" above.
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">ISBN Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.isbn}
                    onChange={(e) => setFormData({ ...formData, isbn: e.target.value, barcode: e.target.value.replace(/-/g, '') })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Publisher</label>
                  <input
                    type="text"
                    value={formData.publisher}
                    onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Total Copies</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.totalCopies}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        totalCopies: parseInt(e.target.value) || 1,
                        availableCopies: parseInt(e.target.value) || 1,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Book Condition</label>
                  <select
                    value={formData.condition}
                    onChange={(e) => setFormData({ ...formData, condition: e.target.value as BookCondition })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-hidden focus:border-[#0B4F8C]"
                  >
                    <option value="New">New</option>
                    <option value="Good">Good</option>
                    <option value="Worn">Worn</option>
                    <option value="Damaged">Damaged</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Book Cover Image URL <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={formData.coverUrl || ''}
                  onChange={(e) => setFormData({ ...formData, coverUrl: e.target.value })}
                  placeholder="https://example.com/cover.jpg (Optional - leave empty for default cover)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#0B4F8C]"
                />
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                  Optional field. If no URL is provided or if the image fails to load, RLMS generates a clean default book cover automatically.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Book Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#0B4F8C]"
                  placeholder="Summary of chapters or topics..."
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAddModalOpen(false);
                    setEditingBook(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-bold shadow-md"
                >
                  Save Book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Barcode Label Modal */}
      {barcodeModalBook && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="font-extrabold text-slate-900 dark:text-white text-sm">Printable Book Label</span>
              <button
                onClick={() => setBarcodeModalBook(null)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 space-y-2">
              <p className="font-extrabold text-slate-900 dark:text-white text-xs">{barcodeModalBook.title}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Shelf: {barcodeModalBook.shelfNumber} • {barcodeModalBook.category}
              </p>

              {/* Barcode visual SVG representation */}
              <div className="my-3 py-2 px-4 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center">
                <div className="flex items-center justify-center gap-1 h-12 w-full">
                  {[...Array(28)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-full ${i % 2 === 0 ? 'w-1 bg-slate-900 dark:bg-slate-100' : i % 3 === 0 ? 'w-0.5 bg-slate-900 dark:bg-slate-100' : 'w-1.5 bg-slate-900 dark:bg-slate-100'}`}
                    />
                  ))}
                </div>
                <p className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 tracking-widest mt-1">
                  {barcodeModalBook.barcode}
                </p>
              </div>

              <div className="text-[10px] font-mono text-slate-400">
                QR Tag: {barcodeModalBook.qrCode}
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-bold shadow-md flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print Shelf Sticker</span>
            </button>
          </div>
        </div>
      )}

      {/* Offline Action Notice Modal */}
      {offlineActionNotice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
              <WifiOff className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1.5">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Internet Connection Required
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {offlineActionNotice}
              </p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-[11px] space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                <Database className="w-3.5 h-3.5 text-[#0B4F8C] dark:text-blue-400" />
                <span>IndexedDB Offline Reading Active</span>
              </div>
              <p>
                All book records ({books.length} cached items), shelf assignments, search indexes, and barcode previews remain accessible while offline.
              </p>
            </div>

            <button
              onClick={() => setOfflineActionNotice(null)}
              className="w-full py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white font-extrabold text-xs shadow-md transition-all"
            >
              Understand &amp; Continue Browsing
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
