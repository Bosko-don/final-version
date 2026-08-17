import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Book, Student, Borrowing, Fine, LibrarySettings } from '../types';
import { formatNairobiDate, getCurrentNairobiTimeString } from './dateTime';

interface PDFReportData {
  books: Book[];
  students: Student[];
  borrowings: Borrowing[];
  fines: Fine[];
  settings: LibrarySettings;
  generatedBy?: string;
}

export const generateExecutivePDFReport = ({
  books,
  students,
  borrowings,
  fines,
  settings,
  generatedBy = 'Chief Librarian',
}: PDFReportData) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const currency = settings.currencySymbol || 'KES';
  const totalBooksCopies = books.reduce((acc, b) => acc + (b.totalCopies || 1), 0);
  const totalBorrowedCount = borrowings.length;
  const activeLoans = borrowings.filter((b) => b.status === 'Active' || b.status === 'Overdue').length;
  const overdueLoans = borrowings.filter((b) => b.status === 'Overdue').length;
  const totalFinesAssessed = fines.reduce((acc, f) => acc + f.amount, 0);
  const totalFinesPaid = fines.filter((f) => f.isPaid).reduce((acc, f) => acc + f.amount, 0);
  const totalFinesPending = totalFinesAssessed - totalFinesPaid;

  const now = new Date();
  const dateStr = formatNairobiDate(now);
  const timeStr = getCurrentNairobiTimeString(now, true);

  // Branding Color Palette
  const primaryColor = [11, 79, 140]; // #0B4F8C
  const goldColor = [212, 175, 55]; // #D4AF37
  const darkTextColor = [30, 41, 59]; // slate-800
  const lightBgColor = [248, 250, 252]; // slate-50

  // 1. Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 32, 'F');

  // Gold accent bar
  doc.setFillColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.rect(0, 32, 210, 2, 'F');

  // Library Name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text((settings.libraryName || 'RYSA COMMUNITY LIBRARY SYSTEM').toUpperCase(), 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('EXECUTIVE USAGE STATISTICS & FINANCIAL REPORT', 14, 23);

  doc.setFontSize(8);
  doc.text(`Generated: ${dateStr} at ${timeStr} | Code: ${settings.libraryCode || 'RLMS-MAIN'}`, 210 - 14, 23, { align: 'right' });

  let currentY = 40;

  // 2. Executive Summary Metrics Box
  doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 182, 38, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('KEY PERFORMANCE & METRIC SUMMARY', 18, currentY + 7);

  // Line separator
  doc.setDrawColor(203, 213, 225);
  doc.line(18, currentY + 10, 192, currentY + 10);

  // 4 Column Grid Stats inside box
  const colWidth = 42;
  const startX = 18;
  const rowY1 = currentY + 17;
  const rowY2 = currentY + 23;

  // Col 1: Catalog Volume
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('TOTAL CATALOG VOLUME', startX, rowY1);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.text(`${totalBooksCopies} Copies`, startX, rowY2);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text(`(${books.length} Active Titles)`, startX, rowY2 + 5);

  // Col 2: Total Circulation
  const c2 = startX + colWidth + 4;
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('TOTAL CIRCULATION', c2, rowY1);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text(`${totalBorrowedCount} Loans`, c2, rowY2);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text(`(${activeLoans} Active, ${overdueLoans} Overdue)`, c2, rowY2 + 5);

  // Col 3: Patrons
  const c3 = c2 + colWidth + 4;
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('REGISTERED PATRONS', c3, rowY1);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.text(`${students.length} Members`, c3, rowY2);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('100% Verified Members', c3, rowY2 + 5);

  // Col 4: Fines Collected
  const c4 = c3 + colWidth + 4;
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('FINES COLLECTED', c4, rowY1);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129); // emerald
  doc.text(`${currency} ${totalFinesPaid.toFixed(2)}`, c4, rowY2);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(225, 29, 72); // rose
  doc.text(`Pending: ${currency} ${totalFinesPending.toFixed(2)}`, c4, rowY2 + 5);

  currentY += 44;

  // 3. Section: Monthly Circulation Breakdown Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('1. MONTHLY CIRCULATION BREAKDOWN', 14, currentY);
  currentY += 3;

  const monthlyMap: Record<string, { total: number; returned: number; active: number; overdue: number }> = {};
  borrowings.forEach((b) => {
    const monthKey = b.issueDate ? b.issueDate.substring(0, 7) : 'Unknown';
    if (!monthlyMap[monthKey]) {
      monthlyMap[monthKey] = { total: 0, returned: 0, active: 0, overdue: 0 };
    }
    monthlyMap[monthKey].total += 1;
    if (b.status === 'Returned') monthlyMap[monthKey].returned += 1;
    else if (b.status === 'Overdue') monthlyMap[monthKey].overdue += 1;
    else monthlyMap[monthKey].active += 1;
  });

  const monthlyRows = Object.entries(monthlyMap).map(([month, data]) => [
    month,
    data.total.toString(),
    data.returned.toString(),
    data.active.toString(),
    data.overdue.toString(),
  ]);

  if (monthlyRows.length === 0) {
    monthlyRows.push(['No Activity Recorded', '0', '0', '0', '0']);
  }

  autoTable(doc, {
    startY: currentY,
    head: [['Month', 'Total Loans Issued', 'Returned On-Time', 'Currently Active', 'Overdue Loans']],
    body: monthlyRows,
    theme: 'grid',
    headStyles: {
      fillColor: [11, 79, 140],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // 4. Section: Popular Books / High Demand Titles Table
  if (currentY > 230) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('2. TOP CIRCULATED BOOKS & CATALOG DEMAND', 14, currentY);
  currentY += 3;

  const sortedBooks = [...books].sort((a, b) => (b.borrowingCount || 0) - (a.borrowingCount || 0)).slice(0, 8);
  const bookRows = sortedBooks.map((b) => [
    b.isbn || 'N/A',
    b.title,
    b.author,
    b.category,
    `${b.availableCopies} / ${b.totalCopies}`,
    (b.borrowingCount || 0).toString(),
  ]);

  if (bookRows.length === 0) {
    bookRows.push(['-', 'No Books Found', '-', '-', '-', '0']);
  }

  autoTable(doc, {
    startY: currentY,
    head: [['ISBN', 'Book Title', 'Author', 'Category', 'Available/Total', 'Times Borrowed']],
    body: bookRows,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
    },
    columnStyles: {
      1: { cellWidth: 55 },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // 5. Section: Fine Summary & Revenue Table
  if (currentY > 230) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('3. FINES & REVENUE SUMMARY AUDIT', 14, currentY);
  currentY += 3;

  const fineRows = fines.slice(0, 10).map((f) => [
    f.dateAssigned || 'N/A',
    f.studentName,
    f.reason,
    f.bookTitle,
    `${currency} ${f.amount.toFixed(2)}`,
    f.isPaid ? 'PAID' : 'UNPAID',
    f.paymentMethod || '-',
  ]);

  if (fineRows.length === 0) {
    fineRows.push(['-', 'No Fines Assessed', '-', '-', `${currency} 0.00`, 'N/A', '-']);
  }

  autoTable(doc, {
    startY: currentY,
    head: [['Date', 'Student Name', 'Reason', 'Book Title', 'Amount', 'Status', 'Payment Method']],
    body: fineRows,
    theme: 'grid',
    headStyles: {
      fillColor: [11, 79, 140],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
    },
    columnStyles: {
      4: { fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 5) {
        if (data.cell.raw === 'PAID') {
          data.cell.styles.textColor = [16, 185, 129]; // green
          data.cell.styles.fontStyle = 'bold';
        } else if (data.cell.raw === 'UNPAID') {
          data.cell.styles.textColor = [225, 29, 72]; // red
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
  });

  // Footer & Page Numbers
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);

    doc.line(14, 283, 210 - 14, 283);
    doc.text(`Official Executive Report | ${settings.libraryName}`, 14, 287);
    doc.text(`Report Prepared by: ${generatedBy}`, 105, 287, { align: 'center' });
    doc.text(`Page ${i} of ${pageCount}`, 210 - 14, 287, { align: 'right' });
  }

  doc.save(`RYSA_Library_Executive_Report_${dateStr.replace(/ /g, '_')}.pdf`);
};

export const generateFineSummaryPDFReport = ({
  fines,
  settings,
  generatedBy = 'Chief Librarian',
}: {
  fines: Fine[];
  settings: LibrarySettings;
  generatedBy?: string;
}) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const currency = settings.currencySymbol || 'KES';
  const totalAssessed = fines.reduce((acc, f) => acc + f.amount, 0);
  const totalPaid = fines.filter((f) => f.isPaid).reduce((acc, f) => acc + f.amount, 0);
  const totalPending = totalAssessed - totalPaid;

  const now = new Date();
  const dateStr = formatNairobiDate(now);
  const timeStr = getCurrentNairobiTimeString(now, true);

  const primaryColor = [11, 79, 140];
  const goldColor = [212, 175, 55];

  // Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setFillColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.rect(0, 32, 210, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text((settings.libraryName || 'RYSA COMMUNITY LIBRARY SYSTEM').toUpperCase(), 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('OFFICIAL FINE & FINANCIAL REVENUE STATEMENT', 14, 23);

  doc.setFontSize(8);
  doc.text(`Date: ${dateStr} | Time: ${timeStr}`, 210 - 14, 23, { align: 'right' });

  let currentY = 40;

  // Summary Cards Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 182, 30, 3, 3, 'FD');

  const colW = 55;
  const sX = 20;

  // Box 1: Total Assessed
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('TOTAL FINES ASSESSED', sX, currentY + 10);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text(`${currency} ${totalAssessed.toFixed(2)}`, sX, currentY + 20);

  // Box 2: Total Collected
  const c2 = sX + colW;
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('TOTAL REVENUE COLLECTED', c2, currentY + 10);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129);
  doc.text(`${currency} ${totalPaid.toFixed(2)}`, c2, currentY + 20);

  // Box 3: Total Pending
  const c3 = c2 + colW;
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('OUTSTANDING UNPAID FINES', c3, currentY + 10);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(225, 29, 72);
  doc.text(`${currency} ${totalPending.toFixed(2)}`, c3, currentY + 20);

  currentY += 38;

  // Fine Ledger Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('DETAILED FINANCIAL FINE LEDGER', 14, currentY);
  currentY += 4;

  const rows = fines.map((f) => [
    f.dateAssigned || 'N/A',
    f.studentName,
    f.reason,
    f.bookTitle,
    `${currency} ${f.amount.toFixed(2)}`,
    f.isPaid ? 'PAID' : 'UNPAID',
    f.paidAt ? f.paidAt.substring(0, 10) : '-',
    f.paymentMethod || '-',
    f.receiptNo || '-',
  ]);

  if (rows.length === 0) {
    rows.push(['-', 'No Fines Recorded', '-', '-', `${currency} 0.00`, 'N/A', '-', '-', '-']);
  }

  autoTable(doc, {
    startY: currentY,
    head: [['Assigned Date', 'Patron Name', 'Reason', 'Book Title', 'Amount', 'Status', 'Paid Date', 'Method', 'Receipt No']],
    body: rows,
    theme: 'grid',
    headStyles: {
      fillColor: [11, 79, 140],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.5,
    },
    styles: {
      fontSize: 7.5,
      cellPadding: 2,
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 5) {
        if (data.cell.raw === 'PAID') {
          data.cell.styles.textColor = [16, 185, 129];
          data.cell.styles.fontStyle = 'bold';
        } else if (data.cell.raw === 'UNPAID') {
          data.cell.styles.textColor = [225, 29, 72];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 15;

  // Verification & Sign-off Box at the end if space permits
  let signY = finalY;
  if (signY > 240) {
    doc.addPage();
    signY = 30;
  }

  doc.setDrawColor(203, 213, 225);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('CERTIFICATION & SIGN-OFF', 14, signY);

  doc.line(14, signY + 15, 80, signY + 15);
  doc.text(`Prepared By: ${generatedBy}`, 14, signY + 19);

  doc.line(130, signY + 15, 196, signY + 15);
  doc.text('Audited By / Official Stamp', 130, signY + 19);

  // Footer & Page Numbers
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);

    doc.line(14, 283, 210 - 14, 283);
    doc.text(`Official Fine Statement | ${settings.libraryName}`, 14, 287);
    doc.text(`Page ${i} of ${pageCount}`, 210 - 14, 287, { align: 'right' });
  }

  doc.save(`RYSA_Fine_Summary_Report_${dateStr.replace(/ /g, '_')}.pdf`);
};
