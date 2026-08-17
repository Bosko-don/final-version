import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export interface LibrarianRecord {
  id: string;
  staffNo: string;
  fullName: string;
  gender: 'Male' | 'Female';
  role: 'Librarian';
  email: string;
  phone: string;
  department: string;
  avatarUrl: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
  lastLogin: string;
  passwordHash: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const FILE_PATH = path.join(DATA_DIR, 'librarians.json');

function ensureDataFile() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (e) {
    // Read-only filesystem or container limitation
  }
}

function loadFromFile(): LibrarianRecord[] {
  try {
    ensureDataFile();
    if (fs.existsSync(FILE_PATH)) {
      const content = fs.readFileSync(FILE_PATH, 'utf-8');
      return JSON.parse(content) as LibrarianRecord[];
    }
  } catch (e) {
    // Ignore file load error, memory cache will be used
  }
  return [];
}

function saveToFile(records: LibrarianRecord[]): void {
  try {
    ensureDataFile();
    fs.writeFileSync(FILE_PATH, JSON.stringify(records, null, 2), 'utf-8');
  } catch (e) {
    // In serverless/read-only environments, continue in memory
  }
}

let memoryLibrarians: LibrarianRecord[] = loadFromFile();

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + '_rlms_salt_2026').digest('hex');
}

export async function getLibrariansFromDb(): Promise<LibrarianRecord[]> {
  memoryLibrarians = loadFromFile();
  return memoryLibrarians;
}

export async function saveLibrarianToDb(record: LibrarianRecord): Promise<void> {
  const idx = memoryLibrarians.findIndex((l) => l.id === record.id);
  if (idx >= 0) {
    memoryLibrarians[idx] = record;
  } else {
    memoryLibrarians.push(record);
  }
  saveToFile(memoryLibrarians);
}

export async function deleteLibrarianFromDb(id: string): Promise<void> {
  memoryLibrarians = memoryLibrarians.filter((l) => l.id !== id);
  saveToFile(memoryLibrarians);
}

export async function getLibrarianStatus() {
  const librarians = await getLibrariansFromDb();
  const count = librarians.length;
  const existingGenders = librarians.map((l) => l.gender);
  
  let requiredGenderForSecond: 'Male' | 'Female' | null = null;
  if (count === 1) {
    requiredGenderForSecond = existingGenders[0] === 'Male' ? 'Female' : 'Male';
  }

  return {
    count,
    maxLimit: 2,
    availableSlots: Math.max(0, 2 - count),
    canRegister: count < 2,
    existingGenders,
    requiredGenderForSecond,
  };
}

// ---------------------------------------------------------
// Password Recovery / WhatsApp OTP Store
// ---------------------------------------------------------

export interface OtpResetRecord {
  id: string;
  librarianId: string;
  email: string;
  phone: string;
  codeHash: string;
  expiresAt: number;
  attempts: number;
  used: boolean;
  createdAt: number;
}

export interface ResetTokenRecord {
  token: string;
  librarianId: string;
  expiresAt: number;
  used: boolean;
}

let otpRecords: OtpResetRecord[] = [];
let resetTokens: ResetTokenRecord[] = [];

// Clean expired records periodically
function purgeExpiredOtps() {
  const now = Date.now();
  otpRecords = otpRecords.filter((o) => o.expiresAt > now && !o.used);
  resetTokens = resetTokens.filter((t) => t.expiresAt > now && !t.used);
}

export function checkOtpRateLimit(identifier: string): boolean {
  purgeExpiredOtps();
  const now = Date.now();
  const fifteenMinsAgo = now - 15 * 60 * 1000;
  const cleanId = identifier.toLowerCase().trim();

  const recentRequests = otpRecords.filter(
    (o) => (o.email === cleanId || o.phone === cleanId) && o.createdAt >= fifteenMinsAgo
  );

  return recentRequests.length >= 3;
}

export function generateOtpCode(): string {
  // Generate cryptographically random 6-digit code
  const num = crypto.randomInt(100000, 999999);
  return num.toString();
}

export function saveOtpRecord(librarian: LibrarianRecord, plainCode: string): { expiresAt: number } {
  purgeExpiredOtps();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
  const codeHash = hashPassword(plainCode);

  // Mark existing active records for this librarian as used/invalidated
  otpRecords.forEach((o) => {
    if (o.librarianId === librarian.id) o.used = true;
  });

  otpRecords.push({
    id: `otp-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
    librarianId: librarian.id,
    email: librarian.email.toLowerCase().trim(),
    phone: librarian.phone.trim(),
    codeHash,
    expiresAt,
    attempts: 0,
    used: false,
    createdAt: Date.now(),
  });

  return { expiresAt };
}

export function verifyOtpCode(identifier: string, plainCode: string): { success: boolean; error?: string; token?: string; librarianId?: string } {
  purgeExpiredOtps();
  const now = Date.now();
  const cleanId = identifier.toLowerCase().trim();

  const record = otpRecords.find(
    (o) => (o.email === cleanId || o.phone === cleanId) && !o.used && o.expiresAt > now
  );

  if (!record) {
    return { success: false, error: "The verification code is invalid, expired, or has already been used. Please request a new code." };
  }

  if (record.attempts >= 5) {
    record.used = true;
    return { success: false, error: "Too many incorrect attempts. This verification code has been invalidated. Please request a new code." };
  }

  record.attempts += 1;

  if (hashPassword(plainCode) !== record.codeHash) {
    return { success: false, error: `Incorrect verification code. Attempts remaining: ${5 - record.attempts}` };
  }

  // Invalidate code immediately after single use
  record.used = true;

  // Generate single-use reset token valid for 5 minutes
  const token = `rst-${record.id}-${crypto.randomBytes(16).toString('hex')}`;
  resetTokens.push({
    token,
    librarianId: record.librarianId,
    expiresAt: Date.now() + 5 * 60 * 1000,
    used: false,
  });

  return { success: true, token, librarianId: record.librarianId };
}

export async function consumeResetToken(token: string, newPassword: string): Promise<{ success: boolean; error?: string; librarian?: LibrarianRecord }> {
  purgeExpiredOtps();
  const now = Date.now();

  const tokenObj = resetTokens.find((t) => t.token === token && !t.used && t.expiresAt > now);
  if (!tokenObj) {
    return { success: false, error: "Password reset session has expired or is invalid. Please restart the account recovery process." };
  }

  const librarians = await getLibrariansFromDb();
  const librarian = librarians.find((l) => l.id === tokenObj.librarianId);

  if (!librarian) {
    return { success: false, error: "Librarian account not found." };
  }

  // Invalidate token
  tokenObj.used = true;

  // Update password hash
  librarian.passwordHash = hashPassword(newPassword);
  await saveLibrarianToDb(librarian);

  return { success: true, librarian };
}


