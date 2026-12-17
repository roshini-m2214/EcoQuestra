import { PollutionReport } from './types';

function formatStatusLabel(status: PollutionReport['status']): string {
  switch (status) {
    case 'reported':
      return 'Reported';
    case 'assigned':
      return 'Assigned';
    case 'in_progress':
      return 'In Progress';
    case 'resolved':
      return 'Resolved';
  }
}

export function getMonthKey(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatMonthLabel(monthKey: string): string {
  if (monthKey === 'all') return 'All Months';
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
}

export async function exportReportsToExcel(
  reports: PollutionReport[],
  monthLabel: string
): Promise<void> {
  const XLSX = await import('xlsx');
  const rows = reports.map((r) => ({
    'Report ID': r.id,
    Title: r.title,
    Area: r.area,
    Address: r.address,
    Category: r.category,
    Severity: r.severity.toUpperCase(),
    Status: formatStatusLabel(r.status),
    'Reported By': r.citizenName,
    Date: r.dateLabel,
    Time: r.timeLabel,
    Day: r.dayLabel,
    'Assigned Team': r.assignedTeamName ?? 'Unassigned',
    'Alert Mode':
      r.alertMode === 'ai_auto'
        ? 'AI automatic alert sent'
        : r.alertMode === 'manual'
          ? 'Manual alert given'
          : 'Pending',
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Chennai Reports');
  const slug = monthLabel.toLowerCase().replace(/\s+/g, '-');
  XLSX.writeFile(workbook, `ecoquestra-chennai-${slug}.xlsx`);
}

export function exportReportsToWord(reports: PollutionReport[], monthLabel: string): void {
  const escapeHtml = (value: string) =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const rowsHtml = reports
    .map(
      (r) => `
      <tr>
        <td>${escapeHtml(r.id)}</td>
        <td>${escapeHtml(r.title)}</td>
        <td>${escapeHtml(r.area)}</td>
        <td>${escapeHtml(r.category)}</td>
        <td>${escapeHtml(r.severity.toUpperCase())}</td>
        <td>${escapeHtml(formatStatusLabel(r.status))}</td>
        <td>${escapeHtml(r.dateLabel)} (${escapeHtml(r.dayLabel)}, ${escapeHtml(r.timeLabel)})</td>
        <td>${escapeHtml(r.assignedTeamName ?? 'Unassigned')}</td>
      </tr>`
    )
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>EcoQuestra Chennai Civic History</title>
        <style>
          body { font-family: Arial, sans-serif; color: #1D3557; }
          h1 { color: #006D77; font-size: 20px; margin-bottom: 4px; }
          p { color: #457B9D; font-size: 12px; margin-top: 0; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 11px; }
          th { background-color: #006D77; color: #FFFFFF; text-align: left; padding: 6px; border: 1px solid #A8DADC; }
          td { padding: 6px; border: 1px solid #A8DADC; }
        </style>
      </head>
      <body>
        <h1>EcoQuestra — Chennai Civic Pollution & Cleanup Record</h1>
        <p>Filter Period: ${escapeHtml(monthLabel)} · Total Records: ${reports.length}</p>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Issue</th>
              <th>Area</th>
              <th>Category</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Timestamp</th>
              <th>Team</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </body>
    </html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = monthLabel.toLowerCase().replace(/\s+/g, '-');
  link.href = url;
  link.download = `ecoquestra-chennai-${slug}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportReportsToPdf(
  reports: PollutionReport[],
  monthLabel: string
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFillColor(0, 109, 119);
  doc.rect(0, 0, 210, 24, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('EcoQuestra — Chennai Civic History', 14, 12);
  doc.setFontSize(10);
  doc.text(`Period: ${monthLabel} | Records: ${reports.length}`, 14, 19);

  let y = 34;
  doc.setTextColor(29, 53, 87);

  reports.forEach((r, idx) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`${idx + 1}. ${r.title} (${r.id})`, 14, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(
      `Area: ${r.area} | Category: ${r.category} | Severity: ${r.severity.toUpperCase()} | Status: ${formatStatusLabel(r.status)}`,
      14,
      y
    );
    y += 4.5;
    doc.text(
      `Logged: ${r.dateLabel}, ${r.timeLabel} (${r.dayLabel}) | Citizen: ${r.citizenName}`,
      14,
      y
    );
    y += 4.5;
    if (r.assignedTeamName) {
      doc.text(`Assigned Team: ${r.assignedTeamName}`, 14, y);
      y += 4.5;
    }
    doc.setDrawColor(168, 218, 220);
    doc.line(14, y + 1, 196, y + 1);
    y += 6;
  });

  const slug = monthLabel.toLowerCase().replace(/\s+/g, '-');
  doc.save(`ecoquestra-chennai-${slug}.pdf`);
}
