import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate, getStatusLabel } from './formatters';

const fmt = (amount) => {
  const num = Number(amount) || 0;
  return `PHP ${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const BLUE = [79, 142, 247];
const DARK = [26, 42, 79];
const GRAY = [107, 114, 128];
const GREEN = [34, 201, 137];
const RED = [239, 68, 68];
const AMBER = [245, 158, 11];
const LIGHT = [243, 244, 246];

export function exportProjectPDF(project, expenses, payroll, workers) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 40;
  let y = margin;

  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount ?? e.totalAmount ?? 0), 0);
  const totalPayroll = payroll.reduce((s, p) => s + Number(p.totalPay ?? 0), 0);
  const totalSpent = totalExpenses + totalPayroll;
  const budget = project.budget ? Number(project.budget) : null;

  // ─── Header bar ─────────────────────────────────────────────
  doc.setFillColor(...BLUE);
  doc.rect(0, 0, pageW, 56, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('BudgetTracker', margin, 24);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Project Report', margin, 40);

  const today = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
  doc.setFontSize(9);
  doc.text(`Generated: ${today}`, pageW - margin, 36, { align: 'right' });

  y = 76;

  // ─── Project title ───────────────────────────────────────────
  doc.setTextColor(...DARK);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(project.name, margin, y);
  y += 18;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...GRAY);
  const meta = [
    project.location,
    project.startDate ? `${formatDate(project.startDate)}${project.endDate ? ` – ${formatDate(project.endDate)}` : ''}` : null,
    getStatusLabel(project.status),
  ].filter(Boolean).join('   ·   ');
  doc.text(meta, margin, y);
  y += 20;

  // ─── Divider ─────────────────────────────────────────────────
  doc.setDrawColor(...LIGHT);
  doc.setLineWidth(1);
  doc.line(margin, y, pageW - margin, y);
  y += 14;

  // ─── Budget summary (only if budget is set) ──────────────────
  if (budget !== null) {
    const remaining = budget - totalSpent;
    const overBudget = remaining < 0;
    const pct = Math.min((totalSpent / budget) * 100, 100);
    const barColor = pct >= 100 ? RED : pct >= 75 ? AMBER : GREEN;

    const cols = [
      { label: 'Budget', value: fmt(budget), color: BLUE },
      { label: 'Total Spent', value: fmt(totalSpent), color: DARK },
      { label: overBudget ? 'Over Budget' : 'Remaining', value: fmt(Math.abs(remaining)), color: overBudget ? RED : GREEN },
    ];

    const colW = (pageW - margin * 2) / 3;
    cols.forEach((col, i) => {
      const x = margin + i * colW;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...GRAY);
      doc.text(col.label, x, y);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...col.color);
      doc.text(col.value, x, y + 14);
    });
    y += 34;

    // Progress bar
    const barW = pageW - margin * 2;
    doc.setFillColor(...LIGHT);
    doc.roundedRect(margin, y, barW, 6, 3, 3, 'F');
    doc.setFillColor(...barColor);
    doc.roundedRect(margin, y, barW * (pct / 100), 6, 3, 3, 'F');
    y += 18;

    doc.setDrawColor(...LIGHT);
    doc.line(margin, y, pageW - margin, y);
    y += 14;
  }

  // ─── Financial summary ───────────────────────────────────────
  const summaryRows = [
    ['Materials & Expenses', fmt(totalExpenses)],
    ['Payroll', fmt(totalPayroll)],
    ['Total Spent', fmt(totalSpent)],
  ];

  autoTable(doc, {
    startY: y,
    head: [['Summary', 'Amount']],
    body: summaryRows,
    margin: { left: margin, right: margin },
    headStyles: { fillColor: DARK, textColor: [255, 255, 255], fontSize: 9, fontStyle: 'bold' },
    bodyStyles: { fontSize: 9, textColor: DARK },
    columnStyles: { 1: { halign: 'right' } },
    didParseCell: (data) => {
      if (data.row.index === summaryRows.length - 1 && data.section === 'body') {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [235, 242, 255];
      }
    },
    alternateRowStyles: { fillColor: [249, 250, 251] },
  });
  y = doc.lastAutoTable.finalY + 18;

  // ─── Expenses table ──────────────────────────────────────────
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...DARK);
  doc.text('Expenses', margin, y);
  y += 4;

  const expenseRows = expenses.map(e => [
    formatDate(e.date),
    e.categoryName ?? e.category ?? '—',
    e.description ?? '—',
    e.note ?? '—',
    fmt(e.amount ?? e.totalAmount ?? 0),
  ]);

  if (expenseRows.length === 0) expenseRows.push(['No expenses recorded', '', '', '', '']);

  expenseRows.push(['', '', '', 'Subtotal', fmt(totalExpenses)]);

  autoTable(doc, {
    startY: y,
    head: [['Date', 'Category', 'Description', 'Note', 'Amount']],
    body: expenseRows,
    margin: { left: margin, right: margin },
    headStyles: { fillColor: BLUE, textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8, textColor: DARK },
    columnStyles: { 4: { halign: 'right' } },
    didParseCell: (data) => {
      if (data.row.index === expenseRows.length - 1 && data.section === 'body') {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [235, 242, 255];
      }
    },
    alternateRowStyles: { fillColor: [249, 250, 251] },
  });
  y = doc.lastAutoTable.finalY + 18;

  // ─── Payroll table ───────────────────────────────────────────
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...DARK);
  doc.text('Payroll', margin, y);
  y += 4;

  const payrollRows = payroll.map(p => {
    const worker = workers.find(w => w.id === p.workerId);
    return [
      worker?.name ?? 'Unknown',
      `${formatDate(p.periodStart ?? p.date)} – ${formatDate(p.periodEnd ?? p.date)}`,
      String(p.daysWorked),
      fmt(p.dailyRateSnapshot),
      fmt(p.totalPay ?? 0),
    ];
  });

  if (payrollRows.length === 0) payrollRows.push(['No payroll entries recorded', '', '', '', '']);

  payrollRows.push(['', '', '', 'Subtotal', fmt(totalPayroll)]);

  autoTable(doc, {
    startY: y,
    head: [['Worker', 'Period', 'Days', 'Rate/Day', 'Total']],
    body: payrollRows,
    margin: { left: margin, right: margin },
    headStyles: { fillColor: [34, 201, 137], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8, textColor: DARK },
    columnStyles: { 4: { halign: 'right' } },
    didParseCell: (data) => {
      if (data.row.index === payrollRows.length - 1 && data.section === 'body') {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [227, 250, 241];
      }
    },
    alternateRowStyles: { fillColor: [249, 250, 251] },
  });

  // ─── Footer ──────────────────────────────────────────────────
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text(
      `Generated by BudgetTracker · ${today} · Page ${i} of ${pageCount}`,
      pageW / 2,
      doc.internal.pageSize.getHeight() - 20,
      { align: 'center' }
    );
  }

  const fileName = `${project.name.replace(/\s+/g, '_')}_Report.pdf`;
  doc.save(fileName);
}

export function exportProjectCSV(project, expenses, payroll, workers) {
  const rows = [];

  rows.push([`Project Report: ${project.name}`]);
  rows.push([`Location: ${project.location ?? '—'}`]);
  rows.push([`Status: ${getStatusLabel(project.status)}`]);
  rows.push([`Generated: ${new Date().toLocaleDateString('en-PH')}`]);
  rows.push([]);

  // Expenses section
  rows.push(['EXPENSES']);
  rows.push(['Date', 'Category', 'Description', 'Note', 'Amount']);
  expenses.forEach(e => {
    rows.push([
      formatDate(e.date),
      e.categoryName ?? e.category ?? '',
      e.description ?? '',
      e.note ?? '',
      Number(e.amount ?? e.totalAmount ?? 0).toFixed(2),
    ]);
  });
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount ?? e.totalAmount ?? 0), 0);
  rows.push(['', '', '', 'Subtotal', totalExpenses.toFixed(2)]);
  rows.push([]);

  // Payroll section
  rows.push(['PAYROLL']);
  rows.push(['Worker', 'Period Start', 'Period End', 'Days Worked', 'Rate/Day', 'Total']);
  payroll.forEach(p => {
    const worker = workers.find(w => w.id === p.workerId);
    rows.push([
      worker?.name ?? 'Unknown',
      formatDate(p.periodStart ?? p.date),
      formatDate(p.periodEnd ?? p.date),
      p.daysWorked,
      Number(p.dailyRateSnapshot).toFixed(2),
      Number(p.totalPay ?? 0).toFixed(2),
    ]);
  });
  const totalPayroll = payroll.reduce((s, p) => s + Number(p.totalPay ?? 0), 0);
  rows.push(['', '', '', '', 'Subtotal', totalPayroll.toFixed(2)]);
  rows.push([]);
  rows.push(['', '', '', '', 'Grand Total', (totalExpenses + totalPayroll).toFixed(2)]);

  const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${project.name.replace(/\s+/g, '_')}_Report.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
