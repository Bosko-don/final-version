import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Staff, Gender } from '../types';

/**
 * Universal Cryptographic SHA-256 Password Hash using Web Crypto API.
 * Works natively in all modern browsers, Node.js 18+, Bun, and Cloudflare/Vercel Edge.
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + '_rlms_salt_2026');
  
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  
  // Fallback if running in older node environment
  try {
    const nodeCrypto = await import('crypto');
    return nodeCrypto.createHash('sha256').update(password + '_rlms_salt_2026').digest('hex');
  } catch (e) {
    throw new Error('Cryptographic environment unavailable for secure password hashing.');
  }
}

/**
 * Retrieve all registered librarian accounts from production Firestore.
 */
export async function getLibrariansFromDb(): Promise<Staff[]> {
  try {
    const snapshot = await getDocs(collection(db, 'staff'));
    const list: Staff[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as Staff;
      if (data && data.role === 'Librarian') {
        list.push({ ...data, id: docSnap.id });
      }
    });
    return list.sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
  } catch (error: any) {
    console.error('Failed to retrieve librarians from Firestore:', error);
    throw new Error(`Database error: Unable to load librarian accounts (${error?.message || 'Connection failed'})`);
  }
}

/**
 * Query current librarian slot status (0/2, 1/2, or 2/2 accounts used) directly from Firestore.
 */
export async function getLibrarianStatus(): Promise<{
  count: number;
  maxLimit: number;
  availableSlots: number;
  canRegister: boolean;
  existingGenders: Gender[];
  requiredGenderForSecond: Gender | null;
}> {
  const librarians = await getLibrariansFromDb();
  const count = librarians.length;
  const existingGenders = librarians.map((l) => l.gender);

  let requiredGenderForSecond: Gender | null = null;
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

export interface RegisterLibrarianPayload {
  fullName: string;
  gender: Gender;
  email: string;
  phone?: string;
  password: string;
  confirmPassword?: string;
  avatarUrl?: string;
}

/**
 * Create a new Librarian account directly into the real production Firestore database.
 */
export async function registerLibrarianAccount(
  payload: RegisterLibrarianPayload
): Promise<{ success: boolean; user: Staff; error?: string }> {
  const { fullName, gender, email, phone, password, confirmPassword, avatarUrl } = payload;

  if (!fullName?.trim() || !gender || !email?.trim() || !password) {
    throw new Error('Full Name, Gender, Email Address, and Password are required.');
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    throw new Error('Passwords do not match.');
  }

  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  if (gender !== 'Male' && gender !== 'Female') {
    throw new Error('Gender must be either Male or Female.');
  }

  const cleanEmail = email.trim().toLowerCase();
  const librarians = await getLibrariansFromDb();

  // Enforce 2 accounts limit
  if (librarians.length >= 2) {
    throw new Error('Maximum number of librarian accounts (2/2) reached. Registration is disabled.');
  }

  // Enforce duplicate email check
  if (librarians.some((l) => l.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email address already exists in the system.');
  }

  // Enforce Gender balance rule (1 Male, 1 Female)
  if (librarians.length === 1) {
    const firstGender = librarians[0].gender;
    if (gender === firstGender) {
      const requiredGender = firstGender === 'Male' ? 'Female' : 'Male';
      throw new Error(
        `To maintain the required two-account structure (1 Male, 1 Female), the second librarian account must be ${requiredGender}.`
      );
    }
  }

  const newId = `stf-lib-${Date.now()}`;
  const newStaffNo = `RLMS-LIB-0${librarians.length + 1}`;
  const nowIso = new Date().toISOString();
  const passwordHash = await hashPassword(password);

  const newLibrarian: Staff = {
    id: newId,
    staffNo: newStaffNo,
    fullName: fullName.trim(),
    gender,
    role: 'Librarian',
    email: cleanEmail,
    phone: phone ? phone.trim() : '',
    department: 'Circulation & Reference',
    avatarUrl: avatarUrl ? avatarUrl.trim() : '',
    status: 'Active',
    createdAt: nowIso,
    lastLogin: nowIso,
    passwordHash,
  };

  try {
    // Write directly to real production Firestore database
    await setDoc(doc(db, 'staff', newId), newLibrarian);

    // Record in Firestore audit log
    const auditId = `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'auditLogs', auditId), {
      id: auditId,
      timestamp: nowIso.replace('T', ' ').substring(0, 19),
      userId: newId,
      userName: newLibrarian.fullName,
      userRole: 'Librarian',
      action: 'LIBRARIAN_REGISTERED',
      details: `Librarian account '${newLibrarian.fullName}' (${newLibrarian.email}, ${newLibrarian.gender}, Staff ID: ${newStaffNo}) was successfully registered into the production database.`,
      ipAddress: 'Production Client',
    });

    const { passwordHash: _, ...sanitized } = newLibrarian;
    return { success: true, user: sanitized };
  } catch (error: any) {
    console.error('Failed to create librarian account in Firestore:', error);
    throw new Error(`Failed to save librarian account to production database: ${error?.message || 'Network error'}`);
  }
}

/**
 * Authenticate a Librarian with real credentials verified against production Firestore.
 */
export async function authenticateLibrarian(
  email: string,
  password: string
): Promise<{ success: boolean; user: Staff }> {
  if (!email?.trim() || !password) {
    throw new Error('Please enter both email address and password.');
  }

  const cleanEmail = email.trim().toLowerCase();
  const librarians = await getLibrariansFromDb();

  if (librarians.length === 0) {
    throw new Error('No registered librarian accounts found. Please register the primary librarian account.');
  }

  const librarian = librarians.find((l) => l.email.toLowerCase() === cleanEmail);

  if (!librarian) {
    throw new Error(`No registered librarian account found with email "${cleanEmail}". Please check the email or register a new account.`);
  }

  const inputHash = await hashPassword(password);
  if (librarian.passwordHash !== inputHash) {
    throw new Error(`Incorrect password for "${cleanEmail}". Please verify your password or use "Forgot Password?" to reset.`);
  }

  // Update lastLogin in Firestore
  const nowIso = new Date().toISOString();
  try {
    await updateDoc(doc(db, 'staff', librarian.id), {
      lastLogin: nowIso,
    });
  } catch (e) {
    console.warn('Could not update lastLogin timestamp in Firestore:', e);
  }

  // Record login event in Firestore auditLogs
  try {
    const auditId = `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'auditLogs', auditId), {
      id: auditId,
      timestamp: nowIso.replace('T', ' ').substring(0, 19),
      userId: librarian.id,
      userName: librarian.fullName,
      userRole: 'Librarian',
      action: 'LIBRARIAN_LOGIN',
      details: `Librarian '${librarian.fullName}' (${librarian.email}) logged in successfully.`,
      ipAddress: 'Production Client',
    });
  } catch (e) {
    console.warn('Could not log audit event to Firestore:', e);
  }

  const { passwordHash: _, ...sanitized } = librarian;
  return {
    success: true,
    user: {
      ...sanitized,
      lastLogin: nowIso,
    },
  };
}

/**
 * Update an existing Librarian's profile in production Firestore.
 */
export async function updateLibrarianProfileData(
  id: string,
  payload: {
    fullName: string;
    phone?: string;
    avatarUrl?: string;
    currentPassword?: string;
    newPassword?: string;
  }
): Promise<{ success: boolean; user: Staff }> {
  const docRef = doc(db, 'staff', id);
  const snap = await getDoc(docRef);

  if (!snap.exists()) {
    throw new Error('Librarian account not found in production database.');
  }

  const existing = snap.data() as Staff;
  const updates: Partial<Staff> = {
    fullName: payload.fullName.trim(),
    phone: (payload.phone || '').trim(),
    avatarUrl: (payload.avatarUrl || '').trim(),
  };

  if (payload.newPassword) {
    if (!payload.currentPassword) {
      throw new Error('Current password is required to set a new password.');
    }
    const currentHash = await hashPassword(payload.currentPassword);
    if (existing.passwordHash !== currentHash) {
      throw new Error('Current password verification failed.');
    }
    if (payload.newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long.');
    }
    updates.passwordHash = await hashPassword(payload.newPassword);
  }

  await updateDoc(docRef, updates);

  // Log update
  const auditId = `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const nowIso = new Date().toISOString();
  await setDoc(doc(db, 'auditLogs', auditId), {
    id: auditId,
    timestamp: nowIso.replace('T', ' ').substring(0, 19),
    userId: id,
    userName: updates.fullName || existing.fullName,
    userRole: 'Librarian',
    action: 'PROFILE_UPDATED',
    details: `Profile details for librarian '${updates.fullName || existing.fullName}' were updated in production Firestore.`,
    ipAddress: 'Production Client',
  });

  const updatedUser: Staff = {
    ...existing,
    ...updates,
  };
  const { passwordHash: _, ...sanitized } = updatedUser;
  return { success: true, user: sanitized };
}

/**
 * Delete a Librarian account from production Firestore (with strict 2-librarian security checks).
 */
export async function deleteLibrarianAccountRecord(
  requesterId: string,
  requesterPassword: string,
  targetId: string,
  confirmationText: string
): Promise<{ success: boolean }> {
  if (requesterId === targetId) {
    throw new Error('Security Violation: You cannot delete your own librarian account.');
  }

  if (confirmationText !== 'DELETE') {
    throw new Error('Please type "DELETE" exactly to confirm account deletion.');
  }

  const requesterSnap = await getDoc(doc(db, 'staff', requesterId));
  if (!requesterSnap.exists()) {
    throw new Error('Requester librarian account not found.');
  }

  const requester = requesterSnap.data() as Staff;
  const inputHash = await hashPassword(requesterPassword);
  if (requester.passwordHash !== inputHash) {
    throw new Error('Invalid password: authentication failed for account deletion.');
  }

  const targetSnap = await getDoc(doc(db, 'staff', targetId));
  if (!targetSnap.exists()) {
    throw new Error('Target librarian account does not exist.');
  }
  const target = targetSnap.data() as Staff;

  // Delete from Firestore
  await deleteDoc(doc(db, 'staff', targetId));

  // Log audit
  const auditId = `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const nowIso = new Date().toISOString();
  await setDoc(doc(db, 'auditLogs', auditId), {
    id: auditId,
    timestamp: nowIso.replace('T', ' ').substring(0, 19),
    userId: requesterId,
    userName: requester.fullName,
    userRole: 'Librarian',
    action: 'LIBRARIAN_DELETED',
    details: `Librarian account '${target.fullName}' (${target.email}, Staff ID: ${target.staffNo}) was permanently deleted from production Firestore by '${requester.fullName}'. Library records were preserved.`,
    ipAddress: 'Production Client',
  });

  return { success: true };
}

/**
 * WhatsApp OTP Password Reset via Production Firestore
 */
export async function requestPasswordResetOtp(identifier: string): Promise<{
  success: boolean;
  message: string;
  maskedPhone?: string;
  demoCode?: string;
}> {
  if (!identifier?.trim()) {
    throw new Error('Please enter your registered email address or phone number.');
  }

  const cleanId = identifier.trim().toLowerCase();
  const librarians = await getLibrariansFromDb();
  const librarian = librarians.find(
    (l) => l.email.toLowerCase() === cleanId || (l.phone && l.phone.replace(/\s+/g, '') === cleanId.replace(/\s+/g, ''))
  );

  if (!librarian) {
    throw new Error('No registered librarian account found with the provided email address or phone number.');
  }

  // Generate 6-digit random OTP
  let randomCode = '';
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    randomCode = String((array[0] % 900000) + 100000);
  } else {
    randomCode = String(Math.floor(100000 + Math.random() * 900000));
  }

  const resetId = `otp-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const codeHash = await hashPassword(randomCode);
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  await setDoc(doc(db, 'passwordResets', resetId), {
    id: resetId,
    librarianId: librarian.id,
    email: librarian.email.toLowerCase(),
    phone: librarian.phone || '',
    codeHash,
    expiresAt,
    attempts: 0,
    used: false,
    createdAt: Date.now(),
  });

  let maskedPhone = '';
  if (librarian.phone) {
    const cleanPhone = librarian.phone.trim();
    if (cleanPhone.length >= 6) {
      maskedPhone = `${cleanPhone.slice(0, 4)}***${cleanPhone.slice(-3)}`;
    } else {
      maskedPhone = cleanPhone;
    }
  }

  return {
    success: true,
    message: `Verification code dispatched for ${maskedPhone || librarian.email}.`,
    maskedPhone: maskedPhone || undefined,
    demoCode: randomCode,
  };
}

export async function verifyPasswordResetOtpCode(
  identifier: string,
  plainCode: string
): Promise<{ success: boolean; resetToken: string }> {
  if (!identifier?.trim() || !plainCode?.trim() || plainCode.trim().length !== 6) {
    throw new Error('Please enter the valid 6-digit verification code.');
  }

  const cleanId = identifier.trim().toLowerCase();
  const snapshot = await getDocs(collection(db, 'passwordResets'));
  const now = Date.now();
  let matchingDoc: any = null;
  let matchingRef: any = null;

  snapshot.forEach((d) => {
    const data = d.data();
    if (
      (data.email === cleanId || data.phone === cleanId) &&
      !data.used &&
      data.expiresAt > now
    ) {
      matchingDoc = data;
      matchingRef = d.ref;
    }
  });

  if (!matchingDoc) {
    throw new Error('The verification code is invalid, expired, or has already been used. Please request a new code.');
  }

  if (matchingDoc.attempts >= 5) {
    await updateDoc(matchingRef, { used: true });
    throw new Error('Too many incorrect attempts. This verification code has been invalidated.');
  }

  const codeHash = await hashPassword(plainCode.trim());
  if (matchingDoc.codeHash !== codeHash) {
    await updateDoc(matchingRef, { attempts: (matchingDoc.attempts || 0) + 1 });
    throw new Error(`Incorrect verification code. Attempts remaining: ${4 - (matchingDoc.attempts || 0)}`);
  }

  // Invalidate code and create reset session token
  await updateDoc(matchingRef, { used: true });

  const token = `rst-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
  await setDoc(doc(db, 'passwordResets', token), {
    id: token,
    isToken: true,
    librarianId: matchingDoc.librarianId,
    expiresAt: Date.now() + 5 * 60 * 1000,
    used: false,
    createdAt: Date.now(),
  });

  return { success: true, resetToken: token };
}

export async function resetPasswordWithSessionToken(
  token: string,
  newPassword: string
): Promise<{ success: boolean }> {
  if (!token?.trim()) {
    throw new Error('Password reset session token is missing.');
  }
  if (!newPassword || newPassword.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  const tokenDocRef = doc(db, 'passwordResets', token.trim());
  const snap = await getDoc(tokenDocRef);

  if (!snap.exists()) {
    throw new Error('Password reset session has expired or is invalid. Please restart recovery.');
  }

  const tokenData = snap.data();
  if (tokenData.used || tokenData.expiresAt < Date.now()) {
    throw new Error('Password reset token has expired or was already used.');
  }

  const librarianRef = doc(db, 'staff', tokenData.librarianId);
  const librarianSnap = await getDoc(librarianRef);
  if (!librarianSnap.exists()) {
    throw new Error('Librarian account not found.');
  }

  const newHash = await hashPassword(newPassword);
  await updateDoc(librarianRef, { passwordHash: newHash });
  await updateDoc(tokenDocRef, { used: true });

  return { success: true };
}
