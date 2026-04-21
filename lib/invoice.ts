import { Invoice, BusinessProfile, CURRENCIES, TEMPLATE_COLORS } from '@/types';

export function getCurrencySymbol(code: string): string {
  return CURRENCIES.find(c => c.code === code)?.symbol ?? '₹';
}

export function formatCurrency(amount: number, code: string): string {
  const sym = getCurrencySymbol(code);
  return `${sym}${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(d: string): string {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function generateUID(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

// ─── helpers ─────────────────────────────────────────────────────────────────
function hex2rgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

function lighten(rgb: [number, number, number], amount: number): [number, number, number] {
  return [
    Math.min(255, Math.round(rgb[0] + (255 - rgb[0]) * amount)),
    Math.min(255, Math.round(rgb[1] + (255 - rgb[1]) * amount)),
    Math.min(255, Math.round(rgb[2] + (255 - rgb[2]) * amount)),
  ];
}

// ─── PDF generation ───────────────────────────────────────────────────────────
export async function generatePDF(invoice: Invoice, profile: BusinessProfile): Promise<void> {
  const { default: jsPDF }    = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W   = 210;
  const sym = getCurrencySymbol(invoice.currency);

  // ── Color palette ────────────────────────────────────────────────────────
  const templateColor = TEMPLATE_COLORS.find(t => t.id === invoice.templateColor) ?? TEMPLATE_COLORS[0];
  const primary: [number,number,number] = hex2rgb(templateColor.gradient[0]);
  const primaryDark: [number,number,number] = hex2rgb(templateColor.gradient[1]);
  const primaryLight = lighten(primary, 0.90) as [number,number,number];
  const primaryMid   = lighten(primary, 0.70) as [number,number,number];

  const dark:  [number,number,number] = [15, 23, 42];
  const gray:  [number,number,number] = [100, 116, 139];
  const light: [number,number,number] = [248, 250, 252];
  const white: [number,number,number] = [255, 255, 255];
  const border:[number,number,number] = [226, 232, 240];

  const statusMap: Record<string, [number,number,number]> = {
    paid:    [16, 185, 129],
    sent:    [99, 102, 241],
    draft:   [100, 116, 139],
    overdue: [239, 68, 68],
  };

  // ── Gradient header bar ──────────────────────────────────────────────────
  // Simulate gradient with steps
  const headerH = 46;
  const steps = 30;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const r = Math.round(primary[0] + (primaryDark[0] - primary[0]) * t);
    const g = Math.round(primary[1] + (primaryDark[1] - primary[1]) * t);
    const b = Math.round(primary[2] + (primaryDark[2] - primary[2]) * t);
    doc.setFillColor(r, g, b);
    doc.rect((i / steps) * W, 0, W / steps + 0.5, headerH, 'F');
  }

  // Decorative circles
  doc.setFillColor(255, 255, 255);
  doc.setGState(new (doc as any).GState({ opacity: 0.06 }));
  doc.circle(W - 15, -5, 38, 'F');
  doc.circle(W - 40, 30, 20, 'F');
  doc.circle(10, 50, 25, 'F');
  doc.setGState(new (doc as any).GState({ opacity: 1 }));

  // Company name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(...white);
  doc.text(profile.companyName || 'InvoicePro', 14, 18);

  // Sub info
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  const subLines: string[] = [];
  if (profile.gstNumber) subLines.push(`GSTIN: ${profile.gstNumber}`);
  if (profile.phone)     subLines.push(`✆ ${profile.phone}`);
  if (profile.email)     subLines.push(profile.email);
  doc.text(subLines.join('   '), 14, 26);
  if (profile.address)   doc.text(`${profile.address}${profile.city ? ', ' + profile.city : ''}`, 14, 33);

  // "INVOICE" text (right)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(...white);
  doc.text('INVOICE', W - 14, 20, { align: 'right' });

  // ── Meta strip ───────────────────────────────────────────────────────────
  doc.setFillColor(...primaryLight);
  doc.rect(0, headerH, W, 18, 'F');

  const metaY = headerH + 11;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...dark);
  doc.text(`#${invoice.invoiceNumber}`, 14, metaY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...gray);
  doc.text(`Date: ${formatDate(invoice.date)}   |   Due: ${formatDate(invoice.dueDate)}`, 14, metaY + 5.5);

  // Status badge
  const sc = statusMap[invoice.status] ?? gray;
  doc.setFillColor(...sc);
  doc.roundedRect(W - 46, headerH + 4, 32, 9, 2, 2, 'F');
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...white);
  doc.text(invoice.status.toUpperCase(), W - 30, metaY + 0.5, { align: 'center' });

  // ── From / To cards ──────────────────────────────────────────────────────
  const boxY = headerH + 24;
  const boxH = 52;

  // FROM box
  doc.setFillColor(...light);
  doc.setDrawColor(...border);
  doc.setLineWidth(0.3);
  doc.roundedRect(14, boxY, 85, boxH, 3, 3, 'FD');

  // Accent left bar
  doc.setFillColor(...primary);
  doc.roundedRect(14, boxY, 3, boxH, 1.5, 1.5, 'F');

  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primary);
  doc.text('FROM', 22, boxY + 8);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...dark);
  doc.text(profile.companyName || 'Your Company', 22, boxY + 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...gray);
  const fromLines = [
    profile.address,
    [profile.city, profile.state].filter(Boolean).join(', '),
    profile.email,
    profile.website,
  ].filter(Boolean) as string[];
  fromLines.forEach((line, i) => doc.text(line, 22, boxY + 23 + i * 5.5));

  // TO box
  doc.setFillColor(...light);
  doc.roundedRect(111, boxY, 85, boxH, 3, 3, 'FD');
  doc.setFillColor(...primary);
  doc.roundedRect(111, boxY, 3, boxH, 1.5, 1.5, 'F');

  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primary);
  doc.text('BILL TO', 119, boxY + 8);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...dark);
  doc.text(invoice.clientName, 119, boxY + 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...gray);
  const toLines = [
    invoice.clientAddress,
    invoice.clientPhone,
    invoice.clientEmail,
  ].filter(Boolean) as string[];
  toLines.forEach((line, i) => doc.text(line, 119, boxY + 23 + i * 5.5));

  // ── Items table ──────────────────────────────────────────────────────────
  const tableStartY = boxY + boxH + 8;
  autoTable(doc, {
    startY: tableStartY,
    head: [['#', 'Description', 'Qty', 'Rate', 'Amount']],
    body: invoice.items.map((item, i) => [
      String(i + 1),
      item.description,
      item.quantity,
      `${sym}${item.price.toFixed(2)}`,
      `${sym}${item.total.toFixed(2)}`,
    ]),
    theme: 'plain',
    headStyles: {
      fillColor: primary,
      textColor: white,
      fontStyle: 'bold',
      fontSize: 8.5,
      cellPadding: { top: 4, bottom: 4, left: 5, right: 5 },
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: dark,
      cellPadding: { top: 3.5, bottom: 3.5, left: 5, right: 5 },
    },
    alternateRowStyles: { fillColor: primaryLight },
    columnStyles: {
      0: { cellWidth: 10,  halign: 'center'  },
      1: { cellWidth: 85                      },
      2: { cellWidth: 18,  halign: 'center'  },
      3: { cellWidth: 32,  halign: 'right'   },
      4: { cellWidth: 32,  halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: 14, right: 14 },
    tableLineColor: border,
    tableLineWidth: 0.2,
  });

  // ── Totals ────────────────────────────────────────────────────────────────
  const endY = (doc as any).lastAutoTable.finalY + 8;
  const totW = 76;
  const totX = W - 14 - totW;

  // Totals container
  doc.setFillColor(...light);
  doc.setDrawColor(...border);
  doc.setLineWidth(0.3);
  doc.roundedRect(totX, endY, totW + 14, 42, 3, 3, 'FD');

  const rows: [string, string, boolean][] = [
    ['Subtotal', `${sym}${invoice.subtotal.toFixed(2)}`, false],
  ];
  if (invoice.discount > 0) rows.push(['Discount', `-${sym}${invoice.discount.toFixed(2)}`, false]);
  if (invoice.taxRate > 0)  rows.push([`GST (${invoice.taxRate}%)`, `${sym}${invoice.taxAmount.toFixed(2)}`, false]);
  rows.push(['TOTAL', `${sym}${invoice.total.toFixed(2)}`, true]);

  rows.forEach(([label, value, isFinal], i) => {
    const y = endY + 8 + i * 8;
    if (isFinal) {
      doc.setFillColor(...primary);
      doc.roundedRect(totX + 2, y - 5.5, totW + 10, 9, 2, 2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...white);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...gray);
    }
    doc.text(label, totX + 7, y);
    if (isFinal) {
      doc.setTextColor(...white);
    } else {
      doc.setTextColor(...dark);
    }
    doc.setFont('helvetica', isFinal ? 'bold' : 'normal');
    doc.text(value, W - 16, y, { align: 'right' });
  });

  // ── Notes + Bank details ─────────────────────────────────────────────────
  const notesY = endY + 50;

  if (invoice.notes) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...dark);
    doc.text('Notes', 14, notesY);
    doc.setDrawColor(...primaryMid);
    doc.setLineWidth(0.4);
    doc.line(14, notesY + 1, 14 + doc.getTextWidth('Notes'), notesY + 1);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...gray);
    const splitNotes = doc.splitTextToSize(invoice.notes, 85);
    doc.text(splitNotes, 14, notesY + 7);
  }

  if (profile.bankName) {
    const bX = 111;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...dark);
    doc.text('Bank Details', bX, notesY);
    doc.setDrawColor(...primaryMid);
    doc.line(bX, notesY + 1, bX + doc.getTextWidth('Bank Details'), notesY + 1);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...gray);
    const bankLines = [
      profile.bankName       && `Bank: ${profile.bankName}`,
      profile.accountNumber  && `A/C: ${profile.accountNumber}`,
      profile.ifscCode       && `IFSC: ${profile.ifscCode}`,
      profile.upiId          && `UPI: ${profile.upiId}`,
    ].filter(Boolean) as string[];
    bankLines.forEach((l, i) => doc.text(l, bX, notesY + 7 + i * 5.5));
  }

  // ── Footer ────────────────────────────────────────────────────────────────
  const pageH = doc.internal.pageSize.height;
  doc.setFillColor(...primary);
  doc.rect(0, pageH - 14, W, 14, 'F');
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...white);
  doc.text('Thank you for your business!', W / 2, pageH - 5.5, { align: 'center' });
  doc.text('Generated by InvoicePro', W - 14, pageH - 5.5, { align: 'right' });
  doc.setTextColor(200, 200, 220);
  doc.text(profile.website || 'invoicepro.app', 14, pageH - 5.5);

  doc.save(`Invoice_${invoice.invoiceNumber}.pdf`);
}
