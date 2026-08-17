import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  doc,
  collection,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  getDocs
} from 'firebase/firestore';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { db, auth, testConnection, handleFirestoreError, OperationType, signInWithGoogle, logoutFirebase } from '../lib/firebase';
import { getLibrariansFromDb } from '../lib/librarianAuth';
import {
  cacheCatalogToIndexedDB,
  getCachedBooksFromIndexedDB,
  getCachedCategoriesFromIndexedDB,
  getCachedShelvesFromIndexedDB,
  getOfflineCatalogMetadata,
} from '../lib/indexedDbCatalog';
import {
  User,
  UserRole,
  Book,
  Student,
  Staff,
  Borrowing,
  Reservation,
  Fine,
  Category,
  Shelf,
  ShelfStatus,
  AuditLog,
  LibrarySettings,
  NotificationItem,
  BookCondition,
  AttendanceLog,
  BackupRecord,
  BackupStatus,
  BackupType,
} from '../types';
import {
  initialSettings,
  initialBooks,
  initialStudents,
  initialStaff,
  initialBorrowings,
  initialReservations,
  initialFines,
  initialCategories,
  initialShelves,
  initialAuditLogs,
  initialNotifications,
  initialAttendanceLogs,
} from '../data/mockData';

import { generateNextMembershipNo } from '../utils/membership';
import {
  getCurrentNairobiDateString,
  getCurrentNairobiTimeString,
  getCurrentNairobiYear,
  formatNairobiDate,
  calculateVisitDuration,
  createAuthoritativeTimestamp,
} from '../utils/dateTime';

interface LibraryContextType {
  currentUser: User;
  currentLibrarian: Staff | null;
  authStatus: 'loading' | 'unregistered' | 'unauthenticated' | 'authenticated';
  loginLibrarian: (librarian: Staff, rememberMe: boolean) => void;
  logoutLibrarian: () => void;
  refreshAuthStatus: () => Promise<void>;
  isRegisteringSecond: boolean;
  setIsRegisteringSecond: (val: boolean) => void;
  firebaseUser: FirebaseUser | null;
  signInWithGoogle: () => Promise<FirebaseUser>;
  logoutFirebase: () => Promise<void>;
  switchUserRole: (role: UserRole) => void;
  settings: LibrarySettings;
  updateSettings: (newSettings: Partial<LibrarySettings>) => void;
  
  books: Book[];
  addBook: (book: Omit<Book, 'id' | 'addedAt' | 'borrowingCount'>) => Book;
  updateBook: (id: string, updates: Partial<Book>) => void;
  deleteBook: (id: string) => void;
  
  students: Student[];
  addStudent: (student: Omit<Student, 'id' | 'memberSince' | 'booksBorrowedCount' | 'outstandingFines' | 'readingPoints' | 'achievements'>) => Student;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  
  staff: Staff[];
  addStaff: (staff: Omit<Staff, 'id'>) => Staff;
  updateStaff: (id: string, updates: Partial<Staff>) => void;
  deleteStaff: (id: string) => void;
  
  borrowings: Borrowing[];
  issueBook: (studentId: string, bookId: string, notes?: string) => { success: boolean; message: string; borrowing?: Borrowing };
  returnBook: (borrowingId: string, bookCondition?: BookCondition) => { success: boolean; message: string; fineAmount?: number };
  
  reservations: Reservation[];
  reserveBook: (studentId: string, bookId: string) => { success: boolean; message: string };
  cancelReservation: (id: string) => void;
  
  fines: Fine[];
  payFine: (fineId: string, method: 'Cash' | 'Card' | 'M-Pesa' | 'Waived') => void;
  
  categories: Category[];
  addCategory: (category: Omit<Category, 'id' | 'bookCount'>) => void;
  
  shelves: Shelf[];
  addShelf: (shelf: Omit<Shelf, 'id' | 'createdAt' | 'updatedAt' | 'currentBookCount'>) => Promise<Shelf>;
  updateShelf: (id: string, updates: Partial<Shelf>) => Promise<void>;
  toggleShelfStatus: (id: string) => Promise<void>;
  deactivateShelf: (id: string) => Promise<void>;
  activateShelf: (id: string) => Promise<void>;
  deleteShelf: (id: string) => Promise<{ success: boolean; message: string }>;
  getShelfForBook: (book: Book) => Shelf | undefined;
  getBooksForShelf: (shelf: Shelf) => Book[];
  
  auditLogs: AuditLog[];
  addAuditLog: (action: string, details: string) => void;
  
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;

  attendanceLogs: AttendanceLog[];
  recordAttendanceScan: (scannedValue: string) => { success: boolean; message: string; type: 'entry' | 'exit'; log?: AttendanceLog };
  checkoutStudentManual: (attendanceId: string) => { success: boolean; message: string };
  
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  
  activeView: string;
  setActiveView: (view: string) => void;
  
  quickIssueModalOpen: boolean;
  setQuickIssueModalOpen: (open: boolean) => void;
  
  quickReturnModalOpen: boolean;
  setQuickReturnModalOpen: (open: boolean) => void;
  
  aiAssistantOpen: boolean;
  setAiAssistantOpen: (open: boolean) => void;

  resetToDefaults: () => void;
  exportDatabaseJSON: () => string;
  importDatabaseJSON: (jsonStr: string) => boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  isFirebaseConnected: boolean;
  isOnline: boolean;
  offlineCatalogCount: number;
  lastCatalogSync: string | null;
  refreshOfflineCatalogCache: () => Promise<void>;

  backups: BackupRecord[];
  createBackup: (type?: BackupType) => Promise<BackupRecord>;
  restoreBackup: (backupId: string) => Promise<{ success: boolean; message: string }>;
  deleteBackupRecord: (backupId: string) => Promise<void>;
  systemHealthStatus: {
    status: 'Healthy' | 'Warning' | 'At Risk';
    lastBackup: string | null;
    nextScheduledBackup: string;
    backupCount: number;
    hasErrors: boolean;
    lastError: string | null;
    latestBackupRecord: BackupRecord | null;
    message: string;
  };
  store: {
    settings: LibrarySettings;
    books: Book[];
    students: Student[];
    staff: Staff[];
    borrowings: Borrowing[];
    reservations: Reservation[];
    fines: Fine[];
    categories: Category[];
    shelves: Shelf[];
    auditLogs: AuditLog[];
    notifications: NotificationItem[];
    attendanceLogs: AttendanceLog[];
  };
}


const STORAGE_KEY = 'rysa_rlms_v1_store';

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export const LibraryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load initial or stored state
  const loadStoredData = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.settings) {
          parsed.settings.libraryName = 'RYSA COMMUNITY LIBRARY SYSTEM';
        }
        return parsed;
      }
    } catch (e) {
      console.error('Failed to parse saved RLMS storage', e);
    }
    return {
      settings: initialSettings,
      books: initialBooks,
      students: initialStudents,
      staff: initialStaff,
      borrowings: initialBorrowings,
      reservations: initialReservations,
      fines: initialFines,
      categories: initialCategories,
      shelves: initialShelves,
      auditLogs: initialAuditLogs,
      notifications: initialNotifications,
      attendanceLogs: initialAttendanceLogs,
    };
  };

  const [store, setStore] = useState(loadStoredData);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineCatalogCount, setOfflineCatalogCount] = useState<number>(0);
  const [lastCatalogSync, setLastCatalogSync] = useState<string | null>(null);

  // Initialize Theme (persistent across reloads, PWA launches, and tabs)
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    try {
      const savedTheme = localStorage.getItem('rlms_theme');
      if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme;
      }
      if (store?.settings?.themeMode === 'dark' || store?.settings?.themeMode === 'light') {
        return store.settings.themeMode;
      }
    } catch (e) {
      console.warn('[RLMS] Failed to read theme from storage:', e);
    }
    return 'light';
  });

  // Apply .dark class to root document element and sync localStorage
  useEffect(() => {
    try {
      localStorage.setItem('rlms_theme', theme);
    } catch (e) {}

    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      root.style.colorScheme = 'light';
    }
  }, [theme]);

  const toggleTheme = () => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      setStore((curr: any) => ({
        ...curr,
        settings: {
          ...curr.settings,
          themeMode: next,
        },
      }));
      return next;
    });
  };

  const setTheme = (newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
    setStore((curr: any) => ({
      ...curr,
      settings: {
        ...curr.settings,
        themeMode: newTheme,
      },
    }));
  };

  // Initialize and listen to online/offline network changes + load cached catalog
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      console.log('[RLMS] Network connection restored: Online');
    };
    const handleOffline = () => {
      setIsOnline(false);
      console.log('[RLMS] Network connection lost: Switched to IndexedDB offline catalog mode');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Read stored offline catalog sync metadata from IndexedDB
    getOfflineCatalogMetadata().then((meta) => {
      if (meta) {
        setOfflineCatalogCount(meta.booksCount);
        setLastCatalogSync(meta.lastSync);
      }
    });

    // If initial launch is completely offline, hydrate catalog immediately from IndexedDB
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      getCachedBooksFromIndexedDB().then((cached) => {
        if (cached && cached.length > 0) {
          setStore((prev: any) => ({
            ...prev,
            books: cached,
          }));
          setOfflineCatalogCount(cached.length);
        }
      });
      getCachedCategoriesFromIndexedDB().then((cachedCats) => {
        if (cachedCats && cachedCats.length > 0) {
          setStore((prev: any) => ({
            ...prev,
            categories: cachedCats,
          }));
        }
      });
      getCachedShelvesFromIndexedDB().then((cachedShelves) => {
        if (cachedShelves && cachedShelves.length > 0) {
          setStore((prev: any) => ({
            ...prev,
            shelves: cachedShelves,
          }));
        }
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Automatically keep IndexedDB offline catalog in sync whenever books, categories, or shelves change
  useEffect(() => {
    if (store.books && store.books.length > 0) {
      cacheCatalogToIndexedDB(store.books, store.categories, store.shelves)
        .then(() => {
          setOfflineCatalogCount(store.books.length);
          setLastCatalogSync(new Date().toISOString());
        })
        .catch((err) => {
          console.warn('[RLMS] Background IndexedDB catalog caching notice:', err);
        });
    }
  }, [store.books, store.categories, store.shelves]);

  const refreshOfflineCatalogCache = async () => {
    if (store.books && store.books.length > 0) {
      await cacheCatalogToIndexedDB(store.books, store.categories, store.shelves);
      setOfflineCatalogCount(store.books.length);
      setLastCatalogSync(new Date().toISOString());
    }
  };

  // Sync to localStorage as fallback
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [store]);

  // Test Firestore Connection & Listen to Auth changes
  useEffect(() => {
    const HAS_PURGED_KEY = 'rysa_demo_data_purged_v2';
    if (!localStorage.getItem(HAS_PURGED_KEY)) {
      localStorage.setItem(HAS_PURGED_KEY, 'true');
      resetToDefaults();
    }

    testConnection().then(() => setIsFirebaseConnected(true)).catch(() => {});

    const unsubAuth = onAuthStateChanged(auth, (usr) => {
      setFirebaseUser(usr);
    });

    return () => unsubAuth();
  }, []);

  // Sync collections from Firestore with initial seeding
  useEffect(() => {
    const unsubscribes: (() => void)[] = [];

    const syncCollection = <T extends { id: string }>(
      collectionPath: string,
      initialData: T[],
      onUpdate: (data: T[]) => void
    ) => {
      try {
        const colRef = collection(db, collectionPath);
        const unsub = onSnapshot(
          colRef,
          async (snapshot) => {
            if (snapshot.empty) {
              if (initialData.length > 0) {
                try {
                  const batch = writeBatch(db);
                  initialData.forEach((item) => {
                    batch.set(doc(db, collectionPath, item.id), item);
                  });
                  await batch.commit();
                } catch (seedErr) {
                  console.warn(`Failed to seed collection ${collectionPath}:`, seedErr);
                }
              } else {
                onUpdate([]);
              }
            } else {
              const items = snapshot.docs.map((d) => d.data() as T);
              onUpdate(items);
            }
          },
          (error) => {
            handleFirestoreError(error, OperationType.GET, collectionPath);
          }
        );
        unsubscribes.push(unsub);
      } catch (err) {
        console.error(`Error setting up snapshot for ${collectionPath}`, err);
      }
    };

    syncCollection<Book>('books', initialBooks, (data) => setStore(prev => ({ ...prev, books: data })));
    syncCollection<Category>('categories', initialCategories, (data) => setStore(prev => ({ ...prev, categories: data })));
    syncCollection<Student>('students', initialStudents, (data) => setStore(prev => ({ ...prev, students: data })));
    syncCollection<Staff>('staff', initialStaff, (data) => setStore(prev => ({ ...prev, staff: data })));
    syncCollection<Borrowing>('borrowings', initialBorrowings, (data) => setStore(prev => ({ ...prev, borrowings: data })));
    syncCollection<Reservation>('reservations', initialReservations, (data) => setStore(prev => ({ ...prev, reservations: data })));
    syncCollection<Fine>('fines', initialFines, (data) => setStore(prev => ({ ...prev, fines: data })));
    syncCollection<Shelf>('shelves', initialShelves, (data) => setStore(prev => ({ ...prev, shelves: data })));
    syncCollection<NotificationItem>('notifications', initialNotifications, (data) => setStore(prev => ({ ...prev, notifications: data })));
    syncCollection<AttendanceLog>('attendanceLogs', initialAttendanceLogs, (data) => setStore(prev => ({ ...prev, attendanceLogs: data })));
    syncCollection<AuditLog>('auditLogs', initialAuditLogs, (data) => setStore(prev => ({ ...prev, auditLogs: data })));
    syncCollection<BackupRecord>('backups', [], (data) => {
      let merged = [...data];
      try {
        const local = localStorage.getItem('rlms_backups_snapshots_v1');
        if (local) {
          const parsed: BackupRecord[] = JSON.parse(local);
          const existingIds = new Set(data.map((d) => d.id));
          parsed.forEach((p) => {
            if (!existingIds.has(p.id)) {
              merged.push(p);
            }
          });
        }
      } catch (e) {
        console.warn('Local backups cache read warning:', e);
      }
      const sorted = merged.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      setBackups(sorted);
    });

    // Settings single document
    try {
      const settingsRef = doc(db, 'settings', 'config');
      const unsubSettings = onSnapshot(
        settingsRef,
        async (snapshot) => {
          if (!snapshot.exists()) {
            try {
              await setDoc(settingsRef, initialSettings);
            } catch (err) {
              console.warn('Failed to seed settings doc:', err);
            }
          } else {
            const data = snapshot.data() as LibrarySettings;
            if (data.libraryName) {
              data.libraryName = 'RYSA COMMUNITY LIBRARY SYSTEM';
            }
            setStore(prev => ({ ...prev, settings: data }));
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, 'settings/config');
        }
      );
      unsubscribes.push(unsubSettings);
    } catch (err) {
      console.error('Error setting up settings listener', err);
    }

    return () => {
      unsubscribes.forEach(u => u());
    };
  }, []);

  // Librarian Auth State
  const [currentLibrarian, setCurrentLibrarian] = useState<Staff | null>(null);
  const [authStatus, setAuthStatus] = useState<'loading' | 'unregistered' | 'unauthenticated' | 'authenticated'>('loading');
  const [isRegisteringSecond, setIsRegisteringSecond] = useState(false);

  // Sync current User object with currentLibrarian
  const currentUser: User = currentLibrarian
    ? {
        id: currentLibrarian.id,
        name: currentLibrarian.fullName,
        email: currentLibrarian.email,
        role: 'Librarian',
        gender: currentLibrarian.gender,
        department: currentLibrarian.department || 'Circulation & Reference',
        phone: currentLibrarian.phone,
        avatarUrl: currentLibrarian.avatarUrl,
        memberSince: currentLibrarian.createdAt ? currentLibrarian.createdAt.split('T')[0] : '2024-01-01',
        status: currentLibrarian.status === 'Active' ? 'Active' : 'Inactive',
        lastLogin: currentLibrarian.lastLogin,
      }
    : {
        id: 'stf-guest',
        name: 'Librarian Guest',
        email: 'guest@rysa.edu',
        role: 'Librarian',
        memberSince: '2024-01-01',
        status: 'Active',
      };

  const refreshAuthStatus = async () => {
    try {
      const librarians = await getLibrariansFromDb();

      if (Array.isArray(librarians)) {
        setStore((prev: any) => ({ ...prev, staff: librarians }));
      }

      if (!librarians || librarians.length === 0) {
        setAuthStatus('unregistered');
        setCurrentLibrarian(null);
      } else {
        const stored = sessionStorage.getItem('rlms_session_v1') || localStorage.getItem('rlms_session_v1');
        if (stored) {
          try {
            const parsed = JSON.parse(stored) as Staff;
            const match = librarians.find((l) => l.id === parsed.id || l.email.toLowerCase() === parsed.email.toLowerCase());
            if (match) {
              const { passwordHash: _, ...sanitized } = match;
              setCurrentLibrarian(sanitized);
              setAuthStatus('authenticated');
            } else {
              setAuthStatus('unauthenticated');
              setCurrentLibrarian(null);
            }
          } catch (e) {
            setAuthStatus('unauthenticated');
            setCurrentLibrarian(null);
          }
        } else {
          setAuthStatus('unauthenticated');
          setCurrentLibrarian(null);
        }
      }
    } catch (err) {
      console.warn('Failed to load librarian status from Firestore, checking store:', err);
      if (store.staff.length === 0) {
        setAuthStatus('unregistered');
      } else if (!currentLibrarian) {
        setAuthStatus('unauthenticated');
      }
    }
  };

  useEffect(() => {
    refreshAuthStatus();
  }, []);

  const loginLibrarian = (librarian: Staff, rememberMe: boolean) => {
    setCurrentLibrarian(librarian);
    setAuthStatus('authenticated');
    setIsRegisteringSecond(false);

    const sessionStr = JSON.stringify(librarian);
    if (rememberMe) {
      localStorage.setItem('rlms_session_v1', sessionStr);
      sessionStorage.removeItem('rlms_session_v1');
    } else {
      sessionStorage.setItem('rlms_session_v1', sessionStr);
      localStorage.removeItem('rlms_session_v1');
    }

    addAuditLog(
      'LIBRARIAN_LOGIN',
      `Librarian '${librarian.fullName}' (${librarian.email}, Staff No: ${librarian.staffNo}) authenticated successfully into RLMS.`,
      { id: librarian.id, name: librarian.fullName, role: 'Librarian' }
    );
  };

  const logoutLibrarian = () => {
    if (currentLibrarian) {
      addAuditLog('LIBRARIAN_LOGOUT', `Librarian '${currentLibrarian.fullName}' (${currentLibrarian.email}) logged out.`);
    }
    setCurrentLibrarian(null);
    setAuthStatus('unauthenticated');
    sessionStorage.removeItem('rlms_session_v1');
    localStorage.removeItem('rlms_session_v1');
  };

  // 30 Minutes Inactivity Auto-logout
  useEffect(() => {
    if (authStatus !== 'authenticated') return;

    let timeoutId: any;
    const INACTIVITY_LIMIT = 30 * 60 * 1000; // 30 minutes

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        logoutLibrarian();
        alert('Your session expired due to 30 minutes of inactivity. Please log in again.');
      }, INACTIVITY_LIMIT);
    };

    const events = ['mousemove', 'keydown', 'click', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [authStatus]);

  const [activeView, setActiveView] = useState<string>('dashboard');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [quickIssueModalOpen, setQuickIssueModalOpen] = useState(false);
  const [quickReturnModalOpen, setQuickReturnModalOpen] = useState(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);

  const switchUserRole = (_role: UserRole) => {
    // Role is locked to Librarian
    addAuditLog('ROLE_VERIFIED', `Role locked to Librarian`);
  };

  const updateSettings = async (newSettings: Partial<LibrarySettings>) => {
    const updated = { ...store.settings, ...newSettings };
    setStore((prev: any) => ({
      ...prev,
      settings: updated,
    }));
    try {
      await setDoc(doc(db, 'settings', 'config'), updated, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/config');
    }
    addAuditLog(
      'SETTINGS_UPDATE',
      `Updated library system parameters (Name: "${updated.libraryName}", Currency: ${updated.currencySymbol}, Loan Period: ${updated.loanDurationDays} days, Fine Rate: ${updated.fineRatePerDay}/day)`
    );
  };

  const addAuditLog = (action: string, details: string, actor?: { id?: string; name?: string; role?: UserRole }) => {
    const userId = actor?.id || currentLibrarian?.id || currentUser.id || 'stf-guest';
    const userName = actor?.name || currentLibrarian?.fullName || currentUser.name || 'System Operator';
    const userRole = actor?.role || currentLibrarian?.role || currentUser.role || 'Librarian';

    const now = new Date();
    const datePart = getCurrentNairobiDateString(now);
    const timePart = getCurrentNairobiTimeString(now, true);

    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: `${datePart} ${timePart}`,
      userId,
      userName,
      userRole,
      action,
      details,
      ipAddress: '127.0.0.1',
    };
    setStore((prev: any) => ({
      ...prev,
      auditLogs: [newLog, ...(prev.auditLogs || [])],
    }));
    setDoc(doc(db, 'auditLogs', newLog.id), newLog).catch((err) =>
      handleFirestoreError(err, OperationType.WRITE, `auditLogs/${newLog.id}`)
    );
  };

  const addBook = (bookData: Omit<Book, 'id' | 'addedAt' | 'borrowingCount'>): Book => {
    const id = `bk-${Date.now()}`;
    
    // Resolve matching shelf
    let resolvedShelfId = bookData.shelfId;
    let resolvedShelfNumber = bookData.shelfNumber || 'UNASSIGNED';
    let resolvedShelfSection = bookData.shelfSection;
    let resolvedShelfFloor = bookData.shelfFloor;

    if (bookData.shelfId) {
      const match = store.shelves.find((s: Shelf) => s.id === bookData.shelfId);
      if (match) {
        resolvedShelfNumber = match.code;
        resolvedShelfSection = match.section;
        resolvedShelfFloor = match.floor;
      }
    } else if (bookData.shelfNumber) {
      const match = store.shelves.find(
        (s: Shelf) => s.code.toLowerCase() === bookData.shelfNumber.toLowerCase()
      );
      if (match) {
        resolvedShelfId = match.id;
        resolvedShelfNumber = match.code;
        resolvedShelfSection = match.section;
        resolvedShelfFloor = match.floor;
      }
    }

    const newBook: Book = {
      ...bookData,
      id,
      shelfId: resolvedShelfId,
      shelfNumber: resolvedShelfNumber,
      shelfSection: resolvedShelfSection,
      shelfFloor: resolvedShelfFloor,
      addedAt: getCurrentNairobiDateString(),
      borrowingCount: 0,
      rating: 5.0,
    };

    setStore((prev: any) => {
      const updatedCategories = prev.categories.map((cat: Category) =>
        cat.name === newBook.category ? { ...cat, bookCount: cat.bookCount + 1 } : cat
      );
      return {
        ...prev,
        books: [newBook, ...prev.books],
        categories: updatedCategories,
      };
    });

    setDoc(doc(db, 'books', newBook.id), newBook).catch(err =>
      handleFirestoreError(err, OperationType.WRITE, `books/${newBook.id}`)
    );

    addAuditLog('ADD_BOOK', `Added new book: "${newBook.title}" (ISBN: ${newBook.isbn}, Shelf: ${resolvedShelfNumber})`);
    return newBook;
  };

  const updateBook = (id: string, updates: Partial<Book>) => {
    let resolvedUpdates = { ...updates };

    if (updates.shelfId) {
      const match = store.shelves.find((s: Shelf) => s.id === updates.shelfId);
      if (match) {
        resolvedUpdates.shelfNumber = match.code;
        resolvedUpdates.shelfSection = match.section;
        resolvedUpdates.shelfFloor = match.floor;
      }
    } else if (updates.shelfNumber) {
      const match = store.shelves.find(
        (s: Shelf) => s.code.toLowerCase() === updates.shelfNumber!.toLowerCase()
      );
      if (match) {
        resolvedUpdates.shelfId = match.id;
        resolvedUpdates.shelfNumber = match.code;
        resolvedUpdates.shelfSection = match.section;
        resolvedUpdates.shelfFloor = match.floor;
      }
    }

    setStore((prev: any) => ({
      ...prev,
      books: prev.books.map((b: Book) => (b.id === id ? { ...b, ...resolvedUpdates } : b)),
    }));
    updateDoc(doc(db, 'books', id), resolvedUpdates).catch(err =>
      handleFirestoreError(err, OperationType.UPDATE, `books/${id}`)
    );
    addAuditLog('UPDATE_BOOK', `Updated book details for ID: ${id}`);
  };

  const deleteBook = (id: string) => {
    const targetBook = store.books.find((b: Book) => b.id === id);
    setStore((prev: any) => ({
      ...prev,
      books: prev.books.filter((b: Book) => b.id !== id),
    }));
    deleteDoc(doc(db, 'books', id)).catch(err =>
      handleFirestoreError(err, OperationType.DELETE, `books/${id}`)
    );
    addAuditLog('DELETE_BOOK', `Deleted book "${targetBook?.title || id}"`);
  };

  const addStudent = (
    studentData: Omit<
      Student,
      'id' | 'memberSince' | 'booksBorrowedCount' | 'outstandingFines' | 'readingPoints' | 'achievements'
    > & { membershipNo?: string }
  ): Student => {
    const id = `std-${Date.now()}`;
    const currentYear = getCurrentNairobiYear();
    const generatedMembershipNo = studentData.membershipNo || generateNextMembershipNo(store.students, store.settings, currentYear);
    const barcode = studentData.barcode || `BC-${generatedMembershipNo.replace(/[^A-Z0-9]/gi, '')}`;
    const qrCode = studentData.qrCode || `QR-${generatedMembershipNo}`;

    const newStudent: Student = {
      ...studentData,
      id,
      membershipNo: generatedMembershipNo,
      barcode,
      qrCode,
      memberSince: getCurrentNairobiDateString(),
      booksBorrowedCount: 0,
      outstandingFines: 0,
      readingPoints: 10,
      achievements: ['New Member'],
    };

    setStore((prev: any) => ({
      ...prev,
      students: [newStudent, ...prev.students],
    }));

    setDoc(doc(db, 'students', newStudent.id), newStudent).catch((err) =>
      handleFirestoreError(err, OperationType.WRITE, `students/${newStudent.id}`)
    );

    addAuditLog(
      'REGISTER_STUDENT',
      `Registered student ${newStudent.fullName} (Membership No: ${newStudent.membershipNo}, Adm: ${newStudent.admissionNo})`
    );
    return newStudent;
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setStore((prev: any) => ({
      ...prev,
      students: prev.students.map((s: Student) => (s.id === id ? { ...s, ...updates } : s)),
    }));
    updateDoc(doc(db, 'students', id), updates).catch((err) =>
      handleFirestoreError(err, OperationType.UPDATE, `students/${id}`)
    );
    addAuditLog('UPDATE_STUDENT', `Updated profile for student ID: ${id}`);
  };

  const addStaff = (staffData: Omit<Staff, 'id'>): Staff => {
    const newStaff: Staff = {
      ...staffData,
      id: `stf-${Date.now()}`,
    };
    setStore((prev: any) => ({
      ...prev,
      staff: [newStaff, ...prev.staff],
    }));
    setDoc(doc(db, 'staff', newStaff.id), newStaff).catch((err) =>
      handleFirestoreError(err, OperationType.WRITE, `staff/${newStaff.id}`)
    );
    addAuditLog('ADD_STAFF', `Registered staff member ${newStaff.fullName} (${newStaff.staffNo}) as ${newStaff.role}`);
    return newStaff;
  };

  const updateStaff = (id: string, updates: Partial<Staff>) => {
    setStore((prev: any) => ({
      ...prev,
      staff: prev.staff.map((s: Staff) => (s.id === id ? { ...s, ...updates } : s)),
    }));
    updateDoc(doc(db, 'staff', id), updates).catch((err) =>
      handleFirestoreError(err, OperationType.UPDATE, `staff/${id}`)
    );
    addAuditLog('UPDATE_STAFF', `Updated staff record ID: ${id}`);
  };

  const deleteStaff = (id: string) => {
    setStore((prev: any) => ({
      ...prev,
      staff: prev.staff.filter((s: Staff) => s.id !== id),
    }));
    deleteDoc(doc(db, 'staff', id)).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `staff/${id}`)
    );
    addAuditLog('DELETE_STAFF', `Removed staff account ID: ${id}`);
  };

  const issueBook = (studentId: string, bookId: string, notes?: string) => {
    const student = store.students.find(
      (s: Student) =>
        s.id === studentId ||
        s.membershipNo === studentId ||
        s.admissionNo === studentId ||
        s.qrCode === studentId ||
        (s.barcode && s.barcode === studentId) ||
        (s.nationalId && s.nationalId === studentId) ||
        (s.phone && s.phone === studentId)
    );
    const book = store.books.find((b: Book) => b.id === bookId || b.isbn === bookId || b.barcode === bookId || b.qrCode === bookId);

    if (!student) {
      return { success: false, message: 'Student record not found.' };
    }
    if (!book) {
      return { success: false, message: 'Book title/barcode not found.' };
    }
    if (student.status === 'Blocked') {
      return { success: false, message: `Student account is blocked due to excessive fines (KES ${student.outstandingFines}).` };
    }
    if (student.booksBorrowedCount >= store.settings.maxBooksPerStudent) {
      return {
        success: false,
        message: `Student has reached maximum allowed limit of ${store.settings.maxBooksPerStudent} borrowed books.`,
      };
    }
    if (book.availableCopies <= 0) {
      return { success: false, message: 'No physical copies available for borrowing right now.' };
    }

    // Check duplicate
    const activeBorrowing = store.borrowings.find(
      (b: Borrowing) => b.studentId === student.id && b.bookId === book.id && (b.status === 'Active' || b.status === 'Overdue')
    );
    if (activeBorrowing) {
      return { success: false, message: 'Student already has an active borrow record for this exact title.' };
    }

    const issueDate = getCurrentNairobiDateString();
    const dueDateObj = new Date(Date.now() + store.settings.borrowDurationDays * 24 * 60 * 60 * 1000);
    const dueDate = getCurrentNairobiDateString(dueDateObj);

    const newBorrowing: Borrowing = {
      id: `bor-${Date.now()}`,
      bookId: book.id,
      bookTitle: book.title,
      bookIsbn: book.isbn,
      bookCover: book.coverUrl,
      studentId: student.id,
      studentName: student.fullName,
      studentAdmissionNo: student.admissionNo,
      issueDate,
      dueDate,
      status: 'Active',
      issuedBy: currentUser.name,
      fineAmount: 0,
      isFinePaid: true,
      notes: notes || 'Standard issue',
    };

    setStore((prev: any) => ({
      ...prev,
      borrowings: [newBorrowing, ...prev.borrowings],
      books: prev.books.map((b: Book) =>
        b.id === book.id
          ? {
              ...b,
              availableCopies: b.availableCopies - 1,
              status: b.availableCopies - 1 === 0 ? 'Borrowed' : 'Available',
              borrowingCount: b.borrowingCount + 1,
            }
          : b
      ),
      students: prev.students.map((s: Student) =>
        s.id === student.id ? { ...s, booksBorrowedCount: s.booksBorrowedCount + 1, readingPoints: s.readingPoints + 15 } : s
      ),
    }));

    // Firestore writes
    setDoc(doc(db, 'borrowings', newBorrowing.id), newBorrowing).catch((err) =>
      handleFirestoreError(err, OperationType.WRITE, `borrowings/${newBorrowing.id}`)
    );
    updateDoc(doc(db, 'books', book.id), {
      availableCopies: book.availableCopies - 1,
      status: book.availableCopies - 1 === 0 ? 'Borrowed' : 'Available',
      borrowingCount: book.borrowingCount + 1,
    }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `books/${book.id}`));
    updateDoc(doc(db, 'students', student.id), {
      booksBorrowedCount: student.booksBorrowedCount + 1,
      readingPoints: student.readingPoints + 15,
    }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `students/${student.id}`));

    addAuditLog('ISSUE_BOOK', `Issued "${book.title}" to ${student.fullName} (${student.admissionNo}). Due: ${dueDate}`);
    return { success: true, message: `Successfully issued "${book.title}" to ${student.fullName}! Due date: ${dueDate}`, borrowing: newBorrowing };
  };

  const returnBook = (borrowingId: string, bookCondition: BookCondition = 'Good') => {
    const borrowing = store.borrowings.find((b: Borrowing) => b.id === borrowingId || b.bookIsbn === borrowingId);
    if (!borrowing) {
      return { success: false, message: 'Borrowing transaction not found.' };
    }
    if (borrowing.status === 'Returned') {
      return { success: false, message: 'This book has already been returned.' };
    }

    const todayStr = getCurrentNairobiDateString();
    const todayDate = new Date();
    const dueDateObj = new Date(borrowing.dueDate);

    let fineCalculated = 0;
    if (todayDate > dueDateObj) {
      const diffTime = Math.abs(todayDate.getTime() - dueDateObj.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      fineCalculated = diffDays * store.settings.dailyFineRate;
    }

    let newFineObj: Fine | null = null;
    if (fineCalculated > 0) {
      newFineObj = {
        id: `fn-${Date.now()}`,
        borrowingId: borrowing.id,
        studentId: borrowing.studentId,
        studentName: borrowing.studentName,
        bookTitle: borrowing.bookTitle,
        amount: fineCalculated,
        reason: 'Overdue',
        dateAssigned: todayStr,
        isPaid: false,
      };
    }

    setStore((prev: any) => {
      const updatedBorrowings = prev.borrowings.map((b: Borrowing) =>
        b.id === borrowing.id
          ? {
              ...b,
              returnDate: todayStr,
              status: 'Returned' as const,
              fineAmount: fineCalculated,
              isFinePaid: fineCalculated === 0,
            }
          : b
      );

      const updatedBooks = prev.books.map((bk: Book) =>
        bk.id === borrowing.bookId
          ? {
              ...bk,
              availableCopies: bk.availableCopies + 1,
              status: 'Available' as const,
              condition: bookCondition,
            }
          : bk
      );

      const updatedStudents = prev.students.map((st: Student) =>
        st.id === borrowing.studentId
          ? {
              ...st,
              booksBorrowedCount: Math.max(0, st.booksBorrowedCount - 1),
              outstandingFines: st.outstandingFines + fineCalculated,
            }
          : st
      );

      return {
        ...prev,
        borrowings: updatedBorrowings,
        books: updatedBooks,
        students: updatedStudents,
        fines: newFineObj ? [newFineObj, ...prev.fines] : prev.fines,
      };
    });

    // Firestore writes
    updateDoc(doc(db, 'borrowings', borrowing.id), {
      returnDate: todayStr,
      status: 'Returned',
      fineAmount: fineCalculated,
      isFinePaid: fineCalculated === 0,
    }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `borrowings/${borrowing.id}`));

    const targetBook = store.books.find((bk: Book) => bk.id === borrowing.bookId);
    if (targetBook) {
      updateDoc(doc(db, 'books', targetBook.id), {
        availableCopies: targetBook.availableCopies + 1,
        status: 'Available',
        condition: bookCondition,
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `books/${targetBook.id}`));
    }

    const targetStudent = store.students.find((st: Student) => st.id === borrowing.studentId);
    if (targetStudent) {
      updateDoc(doc(db, 'students', targetStudent.id), {
        booksBorrowedCount: Math.max(0, targetStudent.booksBorrowedCount - 1),
        outstandingFines: targetStudent.outstandingFines + fineCalculated,
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `students/${targetStudent.id}`));
    }

    if (newFineObj) {
      setDoc(doc(db, 'fines', newFineObj.id), newFineObj).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `fines/${newFineObj.id}`)
      );
    }

    addAuditLog('RETURN_BOOK', `Processed return of "${borrowing.bookTitle}" from ${borrowing.studentName}. Fine accrued: $${fineCalculated.toFixed(2)}`);
    return {
      success: true,
      message: `Returned "${borrowing.bookTitle}" successfully! ${fineCalculated > 0 ? `Late fine assessed: $${fineCalculated.toFixed(2)}` : 'No overdue fines.'}`,
      fineAmount: fineCalculated,
    };
  };

  const reserveBook = (studentId: string, bookId: string) => {
    const student = store.students.find((s: Student) => s.id === studentId);
    const book = store.books.find((b: Book) => b.id === bookId);

    if (!student || !book) {
      return { success: false, message: 'Invalid student or book selection.' };
    }

    const existingRes = store.reservations.find((r: Reservation) => r.studentId === studentId && r.bookId === bookId && r.status === 'Pending');
    if (existingRes) {
      return { success: false, message: 'You already have an active pending reservation for this book.' };
    }

    const reservedAt = getCurrentNairobiDateString();
    const expiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const expiresAt = getCurrentNairobiDateString(expiry);

    const queuePos = store.reservations.filter((r: Reservation) => r.bookId === bookId && r.status === 'Pending').length + 1;

    const newRes: Reservation = {
      id: `res-${Date.now()}`,
      bookId: book.id,
      bookTitle: book.title,
      studentId: student.id,
      studentName: student.fullName,
      reservedAt,
      expiresAt,
      status: 'Pending',
      queuePosition: queuePos,
    };

    setStore((prev: any) => ({
      ...prev,
      reservations: [newRes, ...prev.reservations],
    }));

    setDoc(doc(db, 'reservations', newRes.id), newRes).catch((err) =>
      handleFirestoreError(err, OperationType.WRITE, `reservations/${newRes.id}`)
    );

    addAuditLog('RESERVE_BOOK', `Placed reservation queue #${queuePos} for "${book.title}" by ${student.fullName}`);
    return { success: true, message: `Reserved "${book.title}"! Queue position: #${queuePos}` };
  };

  const cancelReservation = (id: string) => {
    setStore((prev: any) => ({
      ...prev,
      reservations: prev.reservations.map((r: Reservation) => (r.id === id ? { ...r, status: 'Cancelled' as const } : r)),
    }));
    updateDoc(doc(db, 'reservations', id), { status: 'Cancelled' }).catch((err) =>
      handleFirestoreError(err, OperationType.UPDATE, `reservations/${id}`)
    );
  };

  const payFine = (fineId: string, method: 'Cash' | 'Card' | 'M-Pesa' | 'Waived') => {
    const fine = store.fines.find((f: Fine) => f.id === fineId);
    if (!fine) return;

    const receiptNo = `RCP-${getCurrentNairobiYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const paidAt = getCurrentNairobiDateString();

    setStore((prev: any) => ({
      ...prev,
      fines: prev.fines.map((f: Fine) =>
        f.id === fineId
          ? {
              ...f,
              isPaid: true,
              paidAt,
              paymentMethod: method,
              receiptNo,
            }
          : f
      ),
      students: prev.students.map((s: Student) =>
        s.id === fine.studentId ? { ...s, outstandingFines: Math.max(0, s.outstandingFines - fine.amount) } : s
      ),
    }));

    updateDoc(doc(db, 'fines', fineId), {
      isPaid: true,
      paidAt,
      paymentMethod: method,
      receiptNo,
    }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `fines/${fineId}`));

    const targetStudent = store.students.find((s: Student) => s.id === fine.studentId);
    if (targetStudent) {
      updateDoc(doc(db, 'students', targetStudent.id), {
        outstandingFines: Math.max(0, targetStudent.outstandingFines - fine.amount),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `students/${targetStudent.id}`));
    }

    addAuditLog('PAY_FINE', `Recorded $${fine.amount.toFixed(2)} fine payment (${method}) for student ${fine.studentName}. Receipt: ${receiptNo}`);
  };

  const addCategory = (catData: Omit<Category, 'id' | 'bookCount'>) => {
    const newCat: Category = {
      ...catData,
      id: `cat-${Date.now()}`,
      bookCount: 0,
    };
    setStore((prev: any) => ({
      ...prev,
      categories: [...prev.categories, newCat],
    }));
    setDoc(doc(db, 'categories', newCat.id), newCat).catch((err) =>
      handleFirestoreError(err, OperationType.WRITE, `categories/${newCat.id}`)
    );
    addAuditLog('ADD_CATEGORY', `Created new library category "${newCat.name}"`);
  };

  const addShelf = async (
    shelfData: Omit<Shelf, 'id' | 'createdAt' | 'updatedAt' | 'currentBookCount'>
  ): Promise<Shelf> => {
    const id = `shf-${Date.now()}`;
    const now = new Date().toISOString();
    const newShelf: Shelf = {
      ...shelfData,
      id,
      code: shelfData.code.trim().toUpperCase(),
      name: shelfData.name.trim(),
      floor: shelfData.floor.trim(),
      section: shelfData.section.trim(),
      description: shelfData.description?.trim() || '',
      status: shelfData.status || 'Active',
      capacity: Number(shelfData.capacity) || 100,
      currentBookCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    setStore((prev: any) => ({
      ...prev,
      shelves: [newShelf, ...(prev.shelves || [])],
    }));

    try {
      await setDoc(doc(db, 'shelves', newShelf.id), newShelf);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `shelves/${newShelf.id}`);
    }

    addAuditLog(
      'CREATE_SHELF',
      `Created shelf location "${newShelf.code} — ${newShelf.name}" (${newShelf.floor}, Section: ${newShelf.section}, Status: ${newShelf.status})`
    );

    return newShelf;
  };

  const updateShelf = async (id: string, updates: Partial<Shelf>): Promise<void> => {
    const existingShelf = store.shelves.find((s: Shelf) => s.id === id);
    if (!existingShelf) return;

    const now = new Date().toISOString();
    const sanitizedUpdates: Partial<Shelf> = {
      ...updates,
      ...(updates.code ? { code: updates.code.trim().toUpperCase() } : {}),
      ...(updates.name ? { name: updates.name.trim() } : {}),
      ...(updates.floor ? { floor: updates.floor.trim() } : {}),
      ...(updates.section ? { section: updates.section.trim() } : {}),
      ...(updates.description !== undefined ? { description: updates.description.trim() } : {}),
      ...(updates.capacity !== undefined ? { capacity: Number(updates.capacity) } : {}),
      updatedAt: now,
    };

    const updatedShelf = { ...existingShelf, ...sanitizedUpdates };

    // Also update any books that reference this shelf if code, section, or floor changed
    const booksToSync = store.books.filter(
      (b: Book) => b.shelfId === id || (!b.shelfId && b.shelfNumber === existingShelf.code)
    );

    setStore((prev: any) => ({
      ...prev,
      shelves: prev.shelves.map((s: Shelf) => (s.id === id ? updatedShelf : s)),
      books: prev.books.map((b: Book) => {
        if (b.shelfId === id || (!b.shelfId && b.shelfNumber === existingShelf.code)) {
          return {
            ...b,
            shelfId: updatedShelf.id,
            shelfNumber: updatedShelf.code,
            shelfSection: updatedShelf.section,
            shelfFloor: updatedShelf.floor,
          };
        }
        return b;
      }),
    }));

    try {
      await updateDoc(doc(db, 'shelves', id), sanitizedUpdates);
      // Sync books in Firestore
      if (booksToSync.length > 0 && (updates.code || updates.floor || updates.section)) {
        const batch = writeBatch(db);
        booksToSync.forEach((bk: Book) => {
          batch.update(doc(db, 'books', bk.id), {
            shelfId: updatedShelf.id,
            shelfNumber: updatedShelf.code,
            shelfSection: updatedShelf.section,
            shelfFloor: updatedShelf.floor,
          });
        });
        await batch.commit();
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `shelves/${id}`);
    }

    addAuditLog(
      'UPDATE_SHELF',
      `Updated shelf parameters for "${updatedShelf.code} — ${updatedShelf.name}" (${updatedShelf.floor}, ${updatedShelf.section})`
    );
  };

  const toggleShelfStatus = async (id: string): Promise<void> => {
    const target = store.shelves.find((s: Shelf) => s.id === id);
    if (!target) return;
    const newStatus: ShelfStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    await updateShelf(id, { status: newStatus });
  };

  const deactivateShelf = async (id: string): Promise<void> => {
    await updateShelf(id, { status: 'Inactive' });
  };

  const activateShelf = async (id: string): Promise<void> => {
    await updateShelf(id, { status: 'Active' });
  };

  const deleteShelf = async (id: string): Promise<{ success: boolean; message: string }> => {
    const targetShelf = store.shelves.find((s: Shelf) => s.id === id);
    if (!targetShelf) {
      return { success: false, message: 'Shelf not found.' };
    }

    const booksOnShelf = store.books.filter(
      (b: Book) => b.shelfId === id || b.shelfNumber === targetShelf.code
    );

    if (booksOnShelf.length > 0) {
      return {
        success: false,
        message: `This shelf currently contains ${booksOnShelf.length} book${
          booksOnShelf.length === 1 ? '' : 's'
        } and cannot be permanently deleted. You can deactivate it instead.`,
      };
    }

    setStore((prev: any) => ({
      ...prev,
      shelves: prev.shelves.filter((s: Shelf) => s.id !== id),
    }));

    try {
      await deleteDoc(doc(db, 'shelves', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `shelves/${id}`);
    }

    addAuditLog('DELETE_SHELF', `Deleted empty shelf record "${targetShelf.code} — ${targetShelf.name}"`);

    return {
      success: true,
      message: `Shelf "${targetShelf.code} — ${targetShelf.name}" successfully removed.`,
    };
  };

  const getShelfForBook = (book: Book): Shelf | undefined => {
    if (book.shelfId) {
      const byId = store.shelves.find((s: Shelf) => s.id === book.shelfId);
      if (byId) return byId;
    }
    return store.shelves.find((s: Shelf) => s.code.toLowerCase() === (book.shelfNumber || '').toLowerCase());
  };

  const getBooksForShelf = (shelf: Shelf): Book[] => {
    return store.books.filter(
      (b: Book) => b.shelfId === shelf.id || b.shelfNumber.toLowerCase() === shelf.code.toLowerCase()
    );
  };

  const markNotificationRead = (id: string) => {
    setStore((prev: any) => ({
      ...prev,
      notifications: prev.notifications.map((n: NotificationItem) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
    updateDoc(doc(db, 'notifications', id), { isRead: true }).catch((err) =>
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`)
    );
  };

  const recordAttendanceScan = (
    scannedValue: string
  ): { success: boolean; message: string; type: 'entry' | 'exit'; log?: AttendanceLog } => {
    const term = scannedValue.trim();
    if (!term) {
      return {
        success: false,
        message: 'Please scan or enter a valid Library Membership Number, Admission Number, or QR/Barcode.',
        type: 'entry',
      };
    }

    const student = (store.students || []).find(
      (s: Student) =>
        (s.membershipNo && s.membershipNo.toLowerCase() === term.toLowerCase()) ||
        s.admissionNo.toLowerCase() === term.toLowerCase() ||
        (s.qrCode && s.qrCode.toLowerCase() === term.toLowerCase()) ||
        (s.barcode && s.barcode.toLowerCase() === term.toLowerCase()) ||
        (s.nationalId && s.nationalId.toLowerCase() === term.toLowerCase()) ||
        (s.phone && s.phone.toLowerCase() === term.toLowerCase()) ||
        s.fullName.toLowerCase() === term.toLowerCase()
    );

    if (!student) {
      return {
        success: false,
        message: `No student record found matching "${term}". Please verify the Library Membership Number or register the student.`,
        type: 'entry',
      };
    }

    if (student.status === 'Blocked') {
      return {
        success: false,
        message: `Access Denied: Student account for ${student.fullName} (${student.membershipNo || student.admissionNo}) is Blocked/Suspended.`,
        type: 'entry',
      };
    }

    const currentLogs: AttendanceLog[] = store.attendanceLogs || [];
    const activeLog = currentLogs.find((l) => l.studentId === student.id && l.status === 'Inside Library');

    const now = new Date();
    const timeStr = getCurrentNairobiTimeString(now, true);
    const todayStr = getCurrentNairobiDateString(now);

    if (activeLog) {
      // Exit process
      const exitTimestamp = Date.now();
      const { totalMinutes, formatted: durationFormatted } = calculateVisitDuration(
        activeLog.entryTimestamp,
        exitTimestamp,
        activeLog.entryTime,
        timeStr
      );

      const updatedLog: AttendanceLog = {
        ...activeLog,
        exitTime: timeStr,
        exitTimestamp,
        durationMinutes: totalMinutes,
        durationFormatted,
        status: 'Completed',
      };

      setStore((prev: any) => ({
        ...prev,
        attendanceLogs: (prev.attendanceLogs || []).map((l: AttendanceLog) => (l.id === activeLog.id ? updatedLog : l)),
      }));

      setDoc(doc(db, 'attendanceLogs', activeLog.id), updatedLog).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `attendanceLogs/${activeLog.id}`)
      );

      addAuditLog(
        'ATTENDANCE_EXIT',
        `Exit recorded for ${student.fullName} (${student.membershipNo || student.admissionNo}). Time in library: ${durationFormatted}`
      );

      return {
        success: true,
        message: `Goodbye, ${student.fullName}. Exit recorded successfully. You spent ${durationFormatted} in the library today.`,
        type: 'exit',
        log: updatedLog,
      };
    } else {
      // Entry process
      const newLog: AttendanceLog = {
        id: `att-${Date.now()}`,
        studentId: student.id,
        membershipNo: student.membershipNo || student.admissionNo,
        admissionNo: student.admissionNo,
        studentName: student.fullName,
        passportPhoto: student.passportPhoto,
        department: student.department,
        course: student.course,
        entryDate: todayStr,
        entryTime: timeStr,
        entryTimestamp: Date.now(),
        status: 'Inside Library',
        recordedBy: currentUser.name || 'Librarian',
      };

      setStore((prev: any) => ({
        ...prev,
        attendanceLogs: [newLog, ...(prev.attendanceLogs || [])],
      }));

      setDoc(doc(db, 'attendanceLogs', newLog.id), newLog).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `attendanceLogs/${newLog.id}`)
      );

      addAuditLog(
        'ATTENDANCE_ENTRY',
        `Entry recorded for ${student.fullName} (${student.membershipNo || student.admissionNo})`
      );

      return {
        success: true,
        message: `Welcome, ${student.fullName}. Entry recorded successfully.`,
        type: 'entry',
        log: newLog,
      };
    }
  };

  const checkoutStudentManual = (attendanceId: string): { success: boolean; message: string } => {
    const log = (store.attendanceLogs || []).find((l: AttendanceLog) => l.id === attendanceId);
    if (!log || log.status !== 'Inside Library') {
      return { success: false, message: 'Active attendance record not found.' };
    }

    const now = new Date();
    const timeStr = getCurrentNairobiTimeString(now, true);
    const exitTimestamp = Date.now();
    const { totalMinutes, formatted: durationFormatted } = calculateVisitDuration(
      log.entryTimestamp,
      exitTimestamp,
      log.entryTime,
      timeStr
    );

    const updatedLog: AttendanceLog = {
      ...log,
      exitTime: timeStr,
      exitTimestamp,
      durationMinutes: totalMinutes,
      durationFormatted,
      status: 'Completed',
    };

    setStore((prev: any) => ({
      ...prev,
      attendanceLogs: (prev.attendanceLogs || []).map((l: AttendanceLog) => (l.id === attendanceId ? updatedLog : l)),
    }));

    setDoc(doc(db, 'attendanceLogs', attendanceId), updatedLog).catch((err) =>
      handleFirestoreError(err, OperationType.WRITE, `attendanceLogs/${attendanceId}`)
    );

    addAuditLog('ATTENDANCE_MANUAL_EXIT', `Manual exit checked out for ${log.studentName} (${log.membershipNo})`);

    return { success: true, message: `Checked out ${log.studentName}. Total duration: ${durationFormatted}` };
  };

  const resetToDefaults = async () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.clear();
    setStore({
      settings: initialSettings,
      books: initialBooks,
      students: initialStudents,
      staff: initialStaff,
      borrowings: initialBorrowings,
      reservations: initialReservations,
      fines: initialFines,
      categories: initialCategories,
      shelves: initialShelves,
      auditLogs: initialAuditLogs,
      notifications: initialNotifications,
      attendanceLogs: initialAttendanceLogs,
    });

    try {
      const collectionsToClear = [
        'books',
        'categories',
        'students',
        'borrowings',
        'reservations',
        'fines',
        'shelves',
        'auditLogs',
        'notifications',
        'attendanceLogs',
      ];
      for (const colName of collectionsToClear) {
        try {
          const snap = await getDocs(collection(db, colName));
          if (!snap.empty) {
            const batch = writeBatch(db);
            snap.docs.forEach((d) => batch.delete(d.ref));
            await batch.commit();
          }
        } catch (err) {
          console.warn(`Could not clear collection ${colName}:`, err);
        }
      }

      try {
        const staffSnap = await getDocs(collection(db, 'staff'));
        if (!staffSnap.empty) {
          const batch = writeBatch(db);
          staffSnap.docs.forEach((d) => batch.delete(d.ref));
          initialStaff.forEach((s) => batch.set(doc(db, 'staff', s.id), s));
          await batch.commit();
        }
      } catch (err) {
        console.warn('Could not clear staff collection:', err);
      }

      await setDoc(doc(db, 'settings', 'config'), initialSettings);
    } catch (e) {
      console.error('Error wiping Firestore data:', e);
    }
  };

  // Backup & Recovery Logic
  const BACKUP_STORAGE_KEY = 'rlms_backups_snapshots_v1';

  const sanitizeForDb = <T,>(obj: T): T => {
    return JSON.parse(
      JSON.stringify(obj, (_key, value) => {
        if (value === undefined) return null;
        return value;
      })
    );
  };

  const createBackup = async (type: BackupType = 'MANUAL'): Promise<BackupRecord> => {
    const now = new Date();
    const backupId = `backup-${now.getTime()}`;
    const timestampStr = now.toISOString();

    const snapshotData = sanitizeForDb({
      books: store.books,
      students: store.students,
      staff: store.staff,
      borrowings: store.borrowings,
      reservations: store.reservations,
      fines: store.fines,
      categories: store.categories,
      shelves: store.shelves,
      attendanceLogs: store.attendanceLogs || [],
      auditLogs: store.auditLogs,
      settings: store.settings,
    });

    const recordCounts = {
      books: store.books.length,
      students: store.students.length,
      staff: store.staff.length,
      borrowings: store.borrowings.length,
      reservations: store.reservations.length,
      fines: store.fines.length,
      categories: store.categories.length,
      shelves: store.shelves.length,
      attendanceLogs: (store.attendanceLogs || []).length,
      auditLogs: store.auditLogs.length,
      settings: true,
    };

    const totalRecords = Object.values(recordCounts).reduce(
      (sum, count) => sum + (typeof count === 'number' ? count : 1),
      0
    );

    const jsonString = JSON.stringify(snapshotData);
    const sizeInKB = (jsonString.length / 1024).toFixed(1);
    const sizeFormatted = jsonString.length > 1024 * 1024 
      ? `${(jsonString.length / (1024 * 1024)).toFixed(2)} MB`
      : `${sizeInKB} KB`;

    let backupStatus: BackupStatus = 'SUCCESS';
    let errorMessage: string | undefined = undefined;

    const newBackup: BackupRecord = {
      id: backupId,
      timestamp: timestampStr,
      createdAt: `${formatNairobiDate(now)} | ${getCurrentNairobiTimeString(now, true)}`,
      status: backupStatus,
      type,
      sizeFormatted,
      totalRecords,
      recordCounts,
      createdBy: currentUser.name || currentLibrarian?.fullName || 'System Auto-Backup',
      data: snapshotData,
    };

    try {
      const sanitizedDoc = sanitizeForDb(newBackup);
      await setDoc(doc(db, 'backups', backupId), sanitizedDoc);
    } catch (err: any) {
      console.error('Failed to save backup snapshot to Firestore:', err);
      backupStatus = 'FAILED';
      errorMessage = err?.message || 'Failed to persist snapshot to database';
      newBackup.status = 'FAILED';
      newBackup.errorMessage = errorMessage;
    }

    setBackups((prev) => {
      const updated = [newBackup, ...prev.filter((b) => b.id !== backupId)];
      try {
        localStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(updated.slice(0, 20)));
      } catch (storageErr) {
        console.warn('Could not mirror backup snapshot to localStorage:', storageErr);
      }
      return updated;
    });

    if (backupStatus === 'SUCCESS') {
      addAuditLog(
        'BACKUP_CREATED',
        `Created ${type.toLowerCase().replace('_', '-')} backup snapshot containing ${totalRecords} records (${sizeFormatted})`
      );
    } else {
      addAuditLog(
        'BACKUP_FAILED',
        `Failed to create ${type.toLowerCase().replace('_', '-')} backup snapshot: ${errorMessage}`
      );
      throw new Error(errorMessage || 'Failed to complete database backup');
    }

    return newBackup;
  };

  const restoreBackup = async (backupId: string): Promise<{ success: boolean; message: string }> => {
    const targetBackup = backups.find((b) => b.id === backupId);
    if (!targetBackup || !targetBackup.data) {
      return { success: false, message: 'Backup record snapshot data not found.' };
    }

    try {
      // Create pre-restore safety snapshot first
      try {
        await createBackup('PRE_RESTORE');
      } catch (preBackupErr) {
        console.warn('Pre-restore backup notice:', preBackupErr);
      }

      const data = targetBackup.data;

      // Update Firestore collections with chunked batch writes (safe for >500 items limit)
      const syncToFirestore = async (colName: string, items: any[]) => {
        try {
          const snap = await getDocs(collection(db, colName));
          const ops: Array<{ type: 'delete'; ref: any } | { type: 'set'; ref: any; data: any }> = [];

          snap.docs.forEach((d) => ops.push({ type: 'delete', ref: d.ref }));
          if (items && Array.isArray(items)) {
            items.forEach((item) => {
              if (item && item.id) {
                const cleanItem = sanitizeForDb(item);
                ops.push({ type: 'set', ref: doc(db, colName, item.id), data: cleanItem });
              }
            });
          }

          // Commit in chunks of 400 operations to respect Firestore's 500 ops batch limit
          const CHUNK_SIZE = 400;
          for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
            const chunk = ops.slice(i, i + CHUNK_SIZE);
            const batch = writeBatch(db);
            chunk.forEach((op) => {
              if (op.type === 'delete') {
                batch.delete(op.ref);
              } else {
                batch.set(op.ref, op.data);
              }
            });
            await batch.commit();
          }
        } catch (colErr) {
          console.warn(`Restore error in collection ${colName}:`, colErr);
        }
      };

      if (data.books) await syncToFirestore('books', data.books);
      if (data.students) await syncToFirestore('students', data.students);
      if (data.staff) await syncToFirestore('staff', data.staff);
      if (data.borrowings) await syncToFirestore('borrowings', data.borrowings);
      if (data.reservations) await syncToFirestore('reservations', data.reservations);
      if (data.fines) await syncToFirestore('fines', data.fines);
      if (data.categories) await syncToFirestore('categories', data.categories);
      if (data.shelves) await syncToFirestore('shelves', data.shelves);
      if (data.attendanceLogs) await syncToFirestore('attendanceLogs', data.attendanceLogs);
      if (data.settings) {
        try {
          await setDoc(doc(db, 'settings', 'config'), sanitizeForDb(data.settings));
        } catch (sErr) {
          console.warn('Failed to restore settings doc:', sErr);
        }
      }

      // Update local store
      const updatedStore = {
        ...store,
        books: data.books || store.books,
        students: data.students || store.students,
        staff: data.staff || store.staff,
        borrowings: data.borrowings || store.borrowings,
        reservations: data.reservations || store.reservations,
        fines: data.fines || store.fines,
        categories: data.categories || store.categories,
        shelves: data.shelves || store.shelves,
        attendanceLogs: data.attendanceLogs || store.attendanceLogs,
        settings: data.settings || store.settings,
      };

      setStore(updatedStore);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedStore));
      } catch (lsErr) {
        console.warn('Failed to write restored state to localStorage:', lsErr);
      }

      addAuditLog(
        'DATABASE_RESTORED',
        `Successfully restored RLMS database state from backup ${backupId} (${targetBackup.createdAt})`
      );

      return {
        success: true,
        message: `Database successfully restored to state from ${targetBackup.createdAt}. A pre-restore safety snapshot was created.`,
      };
    } catch (err: any) {
      console.error('Error during database restoration:', err);
      return { success: false, message: err?.message || 'Failed to execute database restoration.' };
    }
  };

  const deleteBackupRecord = async (backupId: string) => {
    try {
      await deleteDoc(doc(db, 'backups', backupId));
    } catch (err) {
      console.warn('Failed to delete backup from Firestore:', err);
    }
    setBackups((prev) => {
      const updated = prev.filter((b) => b.id !== backupId);
      try {
        localStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(updated.slice(0, 20)));
      } catch (lsErr) {
        console.warn('Failed to update local backup cache:', lsErr);
      }
      return updated;
    });
    addAuditLog('BACKUP_DELETED', `Deleted backup snapshot ${backupId}`);
  };

  const latestBackup = backups.length > 0
    ? backups.reduce((newest, b) => new Date(b.timestamp).getTime() > new Date(newest.timestamp).getTime() ? b : newest, backups[0])
    : null;

  const failedBackups = backups.filter((b) => b.status === 'FAILED');
  const hasErrors = failedBackups.length > 0;
  const lastError = hasErrors ? failedBackups[0].errorMessage || 'Unknown backup error' : null;

  const calculateNextScheduled = () => {
    if (!latestBackup) {
      return 'Immediate (Scheduled on launch)';
    }
    const lastTime = new Date(latestBackup.timestamp).getTime();
    const nextTime = new Date(lastTime + 24 * 60 * 60 * 1000);
    return nextTime.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  const systemHealthStatus = {
    status: (latestBackup && (Date.now() - new Date(latestBackup.timestamp).getTime()) < 24 * 60 * 60 * 1000 && !hasErrors)
      ? ('Healthy' as const)
      : backups.length > 0
      ? ('Warning' as const)
      : ('At Risk' as const),
    lastBackup: latestBackup ? latestBackup.createdAt : 'No backups recorded',
    nextScheduledBackup: calculateNextScheduled(),
    backupCount: backups.length,
    hasErrors,
    lastError,
    latestBackupRecord: latestBackup,
    message: latestBackup
      ? `Database protected by ${backups.length} snapshot(s). Latest backup: ${latestBackup.createdAt}.`
      : 'No database backup snapshots exist yet. Trigger a manual backup to safeguard your data.',
  };

  // Automatic Scheduled Daily Backup Check
  useEffect(() => {
    const checkAndRunAutoBackup = async () => {
      // Only run once store has loaded items
      if (store.books.length === 0 && store.students.length === 0) return;

      const lastTime = latestBackup ? new Date(latestBackup.timestamp).getTime() : 0;
      const oneDayMs = 24 * 60 * 60 * 1000;
      const shouldAutoBackup = !latestBackup || (Date.now() - lastTime > oneDayMs);

      if (shouldAutoBackup) {
        try {
          console.log('Initiating automated scheduled database backup...');
          await createBackup('AUTOMATIC');
        } catch (err) {
          console.warn('Auto backup background task notice:', err);
        }
      }
    };

    const timer = setTimeout(() => {
      checkAndRunAutoBackup();
    }, 4000);

    return () => clearTimeout(timer);
  }, [store.books.length, store.students.length, backups.length]);

  const exportDatabaseJSON = () => {
    return JSON.stringify(store, null, 2);
  };

  const importDatabaseJSON = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.books && parsed.students && parsed.settings) {
        setStore(parsed);
        addAuditLog('RESTORE_BACKUP', 'Restored complete database from backup JSON file');
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  return (
    <LibraryContext.Provider
      value={{
        currentUser,
        currentLibrarian,
        authStatus,
        loginLibrarian,
        logoutLibrarian,
        refreshAuthStatus,
        isRegisteringSecond,
        setIsRegisteringSecond,
        firebaseUser,
        signInWithGoogle,
        logoutFirebase,
        isFirebaseConnected,
        switchUserRole,
        settings: store.settings,
        updateSettings,
        books: store.books,
        addBook,
        updateBook,
        deleteBook,
        students: store.students,
        addStudent,
        updateStudent,
        staff: store.staff,
        addStaff,
        updateStaff,
        deleteStaff,
        borrowings: store.borrowings,
        issueBook,
        returnBook,
        reservations: store.reservations,
        reserveBook,
        cancelReservation,
        fines: store.fines,
        payFine,
        categories: store.categories,
        addCategory,
        shelves: store.shelves,
        addShelf,
        updateShelf,
        toggleShelfStatus,
        deactivateShelf,
        activateShelf,
        deleteShelf,
        getShelfForBook,
        getBooksForShelf,
        auditLogs: store.auditLogs,
        addAuditLog,
        notifications: store.notifications,
        markNotificationRead,
        attendanceLogs: store.attendanceLogs || [],
        recordAttendanceScan,
        checkoutStudentManual,
        commandPaletteOpen,
        setCommandPaletteOpen,
        activeView,
        setActiveView,
        quickIssueModalOpen,
        setQuickIssueModalOpen,
        quickReturnModalOpen,
        setQuickReturnModalOpen,
        aiAssistantOpen,
        setAiAssistantOpen,
        resetToDefaults,
        exportDatabaseJSON,
        importDatabaseJSON,
        theme,
        toggleTheme,
        setTheme,
        isOnline,
        offlineCatalogCount,
        lastCatalogSync,
        refreshOfflineCatalogCache,
        backups,
        createBackup,
        restoreBackup,
        deleteBackupRecord,
        systemHealthStatus,
        store,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export const useLibrary = () => {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return context;
};
