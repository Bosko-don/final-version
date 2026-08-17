import { Book, Student, Staff, Borrowing, Reservation, Fine, Category, Shelf, AuditLog, LibrarySettings, NotificationItem, AttendanceLog } from '../types';

export const initialSettings: LibrarySettings = {
  libraryName: 'RYSA COMMUNITY LIBRARY SYSTEM',
  libraryCode: 'RLMS-MAIN',
  logoUrl: '',
  maxBooksPerStudent: 3,
  borrowDurationDays: 14,
  dailyFineRate: 20.0,
  academicYear: '2025/2026',
  openingHours: 'Mon - Fri: 8:00 AM - 5:00 PM',
  lostBookMultiplier: 2.0,
  damagedBookFee: 500.0,
  currencySymbol: 'KES',
  contactEmail: 'admin@rysa.edu',
  contactPhone: '',
  themeMode: 'light',
  isFirstTimeSetupComplete: false,
  membershipPrefix: 'RLMS',
  membershipSeparator: '/',
  membershipResetYearly: true,
  membershipPadDigits: 3,
  membershipSeriesLetter: 'A',
  membershipStartingSeq: 1,
};

export const initialCategories: Category[] = [];

export const initialShelves: Shelf[] = [];

export const initialBooks: Book[] = [];

export const initialStudents: Student[] = [];

export const initialStaff: Staff[] = [];

export const initialBorrowings: Borrowing[] = [];

export const initialReservations: Reservation[] = [];

export const initialFines: Fine[] = [];

export const initialAuditLogs: AuditLog[] = [];

export const initialNotifications: NotificationItem[] = [];

export const initialAttendanceLogs: AttendanceLog[] = [];

