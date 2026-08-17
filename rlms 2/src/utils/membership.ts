import { Student, LibrarySettings } from '../types';
import { getCurrentNairobiYear } from './dateTime';

/**
 * Generates the next unique Library Membership Number based on existing student records and system settings.
 * Default format: RLMS/YYYY/001A (uses current Africa/Nairobi production year)
 */
export function generateNextMembershipNo(
  existingStudents: Student[],
  settings: LibrarySettings,
  registrationYear?: number
): string {
  const year = registrationYear || getCurrentNairobiYear();
  const prefix = (settings.membershipPrefix || 'RLMS').trim().toUpperCase();
  const separator = settings.membershipSeparator || '/';
  const resetYearly = settings.membershipResetYearly !== false;
  const padDigits = settings.membershipPadDigits || 3;
  const seriesLetter = settings.membershipSeriesLetter !== undefined ? settings.membershipSeriesLetter.trim().toUpperCase() : 'A';
  const startSeq = settings.membershipStartingSeq || 1;

  const foundNumbers: number[] = [];

  existingStudents.forEach((std) => {
    const memNo = std.membershipNo || std.admissionNo;
    if (!memNo) return;

    // Split by separator
    const parts = memNo.split(separator);
    if (parts.length >= 3) {
      const yearPart = parseInt(parts[1], 10);
      const seqRaw = parts[2]; // e.g. "001A" or "001"

      const match = seqRaw.match(/^(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num)) {
          if (resetYearly) {
            if (yearPart === year) {
              foundNumbers.push(num);
            }
          } else {
            foundNumbers.push(num);
          }
        }
      }
    }
  });

  const nextSeq = foundNumbers.length > 0 ? Math.max(...foundNumbers) + 1 : startSeq;
  const paddedSeq = String(nextSeq).padStart(padDigits, '0');

  return `${prefix}${separator}${year}${separator}${paddedSeq}${seriesLetter}`;
}

/**
 * Generates a clean SVG barcode pattern data URL or SVG bars array for a string.
 */
export function generateBarcodeData(code: string): boolean[] {
  // Simple deterministic pattern generator for clean vector Code 128 style visual
  const bars: boolean[] = [true, false, true, true, false]; // start
  for (let i = 0; i < code.length; i++) {
    const charCode = code.charCodeAt(i);
    bars.push(charCode % 2 === 0, true, charCode % 3 === 0, false, charCode % 5 !== 0, true);
  }
  bars.push(true, false, true, true, true, false, true); // stop
  return bars;
}
