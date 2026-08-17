export type UserRole = 'Librarian';
export type Gender = 'Male' | 'Female';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  gender?: Gender;
  department?: string;
  phone?: string;
  avatarUrl?: string;
  memberSince: string;
  status: 'Active' | 'Suspended' | 'Inactive';
  lastLogin?: string;
}

export interface LibrarySettings {
  libraryName: string;
  libraryCode: string;
  logoUrl?: string;
  maxBooksPerStudent: number;
  borrowDurationDays: number;
  dailyFineRate: number;
  academicYear: string;
  openingHours: string;
  lostBookMultiplier: number;
  damagedBookFee: number;
  currencySymbol: string;
  contactEmail: string;
  contactPhone: string;
  themeMode: 'light' | 'dark';
  isFirstTimeSetupComplete: boolean;
  // Membership Number Settings
  membershipPrefix?: string;
  membershipSeparator?: string;
  membershipResetYearly?: boolean;
  membershipPadDigits?: number;
  membershipSeriesLetter?: string;
  membershipStartingSeq?: number;
}

export type BookCondition = 'New' | 'Good' | 'Worn' | 'Damaged';
export type BookStatus = 'Available' | 'Borrowed' | 'Reserved' | 'Lost' | 'Damaged';

export interface Book {
  id: string;
  isbn: string;
  barcode: string;
  qrCode: string;
  title: string;
  subtitle?: string;
  author: string;
  publisher: string;
  category: string;
  shelfId?: string; // Foreign key / ID pointing to real Shelf document
  shelfNumber: string; // Shelf code / label (e.g. CS-01) for display and fast search
  shelfSection?: string; // Shelf section (e.g. Technology)
  shelfFloor?: string; // Shelf floor (e.g. Ground Floor)
  edition?: string;
  language: string;
  pages: number;
  publicationYear: number;
  description: string;
  status: BookStatus;
  totalCopies: number;
  availableCopies: number;
  coverUrl?: string;
  condition: BookCondition;
  addedAt: string;
  borrowingCount: number;
  rating?: number;
}

export interface Category {
  id: string;
  name: string;
  code: string;
  bookCount: number;
  description: string;
  color: string;
}

export interface Student {
  id: string;
  membershipNo: string;
  admissionNo: string;
  fullName: string;
  passportPhoto: string;
  department: string;
  faculty?: string;
  course: string;
  year: string;
  email: string;
  phone: string;
  nationalId?: string;
  dateOfBirth?: string;
  isMinor?: boolean;
  parentGuardianName?: string;
  parentGuardianPhone?: string;
  parentGuardianRelationship?: string;
  parentGuardianEmail?: string;
  supportingDocument?: string;
  status: 'Active' | 'Blocked' | 'Graduated';
  booksBorrowedCount: number;
  outstandingFines: number;
  qrCode: string;
  barcode?: string;
  memberSince: string;
  readingPoints: number;
  achievements: string[];
}

export interface Staff {
  id: string;
  staffNo: string;
  fullName: string;
  gender: Gender;
  role: 'Librarian';
  email: string;
  phone: string;
  department: string;
  avatarUrl: string;
  status: 'Active' | 'Inactive';
  shift?: string;
  createdAt?: string;
  lastLogin?: string;
  passwordHash?: string;
}

export type BorrowStatus = 'Active' | 'Returned' | 'Overdue' | 'Lost';

export interface Borrowing {
  id: string;
  bookId: string;
  bookTitle: string;
  bookIsbn: string;
  bookCover?: string;
  studentId: string;
  studentName: string;
  studentAdmissionNo: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: BorrowStatus;
  issuedBy: string;
  fineAmount: number;
  isFinePaid: boolean;
  notes?: string;
}

export type BackupStatus = 'SUCCESS' | 'FAILED' | 'IN_PROGRESS';
export type BackupType = 'MANUAL' | 'AUTOMATIC' | 'PRE_RESTORE';

export interface BackupRecord {
  id: string;
  timestamp: string;
  createdAt: string;
  status: BackupStatus;
  type: BackupType;
  sizeFormatted?: string;
  totalRecords: number;
  recordCounts: {
    students?: number;
    books?: number;
    borrowings?: number;
    attendanceLogs?: number;
    reservations?: number;
    fines?: number;
    staff?: number;
    auditLogs?: number;
    categories?: number;
    shelves?: number;
    settings?: boolean;
  };
  createdBy: string;
  data?: any;
  errorMessage?: string;
}

export interface Reservation {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  reservedAt: string;
  expiresAt: string;
  status: 'Pending' | 'Ready' | 'Fulfilled' | 'Cancelled' | 'Expired';
  queuePosition: number;
}

export interface Fine {
  id: string;
  borrowingId: string;
  studentId: string;
  studentName: string;
  bookTitle: string;
  amount: number;
  reason: 'Overdue' | 'Damaged' | 'Lost';
  dateAssigned: string;
  isPaid: boolean;
  paidAt?: string;
  paymentMethod?: 'Cash' | 'Card' | 'M-Pesa' | 'Waived';
  receiptNo?: string;
}

export type ShelfStatus = 'Active' | 'Inactive';

export interface Shelf {
  id: string;
  code: string; // e.g. "CS-01"
  name: string; // e.g. "Computer Science"
  floor: string; // e.g. "Ground Floor"
  section: string; // e.g. "Technology"
  description?: string;
  status: ShelfStatus; // 'Active' | 'Inactive'
  capacity: number; // e.g. 100
  currentBookCount?: number;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  ipAddress: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  type: 'due_soon' | 'overdue' | 'reservation_ready' | 'fine' | 'announcement';
  isRead: boolean;
  targetRole?: UserRole;
}

export interface AttendanceLog {
  id: string;
  studentId: string;
  membershipNo: string;
  admissionNo: string;
  studentName: string;
  passportPhoto?: string;
  department: string;
  course: string;
  entryDate: string;
  entryTime: string;
  entryTimestamp: number;
  exitTime?: string;
  exitTimestamp?: number;
  durationMinutes?: number;
  durationFormatted?: string;
  status: 'Inside Library' | 'Completed';
  recordedBy: string;
}

