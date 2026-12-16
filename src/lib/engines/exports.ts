'use client';
import { db } from '../db/schema';
import { toast } from 'sonner';

export function exportCSV(rows: Array<Record<string, any>>, filename: string) {
  if (rows.length === 0) { toast.error('Ma\'lumot yo\'q'); return; }
  const cols = Object.keys(rows[0]);
  const esc = (v: any) => {
    if (v === null || v === undefined) return '';
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[",\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  };
  const csv = [
    cols.map(esc).join(','),
    ...rows.map(r => cols.map(c => esc(r[c])).join(',')),
  ].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  download(blob, filename + '.csv');
  toast.success('CSV yuklandi: ' + rows.length + ' qator');
}

export function exportJSON(data: any, filename: string) {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  download(blob, filename + '.json');
  toast.success('JSON yuklandi');
}

export async function exportXLSX(sheets: Array<{ name: string; rows: Array<Record<string, any>> }>, filename: string) {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  for (const sheet of sheets) {
    if (sheet.rows.length === 0) continue;
    const ws = wb.addWorksheet(sheet.name);
    const cols = Object.keys(sheet.rows[0]);
    ws.columns = cols.map(c => ({ header: c, key: c, width: 20 }));
    sheet.rows.forEach(r => {
      const safe: Record<string, any> = {};
      cols.forEach(c => {
        let v = r[c];
        if (typeof v === 'string' && /^[=+\-@]/.test(v)) v = "'" + v;
        safe[c] = v;
      });
      ws.addRow(safe);
    });
    ws.getRow(1).font = { bold: true };
    ws.views = [{ state: 'frozen', ySplit: 1 }];
  }
  const buf = await wb.xlsx.writeBuffer();
  download(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), filename + '.xlsx');
  toast.success('XLSX yuklandi');
}

export async function exportPDF(title: string, sections: Array<{ heading: string; rows: Array<Record<string, any>> }>, filename: string) {
  const { default: jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });

  doc.setFontSize(18);
  doc.text('LeadBot - ' + title, 40, 40);
  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text('Generated: ' + new Date().toLocaleString('uz-UZ'), 40, 56);
  doc.setTextColor(0);

  let y = 80;
  for (const sec of sections) {
    if (sec.rows.length === 0) continue;
    doc.setFontSize(12);
    doc.text(sec.heading, 40, y);
    y += 10;
    const cols = Object.keys(sec.rows[0]);
    autoTable(doc, {
      startY: y,
      head: [cols],
      body: sec.rows.map(r => cols.map(c => String(r[c] ?? ''))),
      styles: { fontSize: 8, cellPadding: 4 },
      headStyles: { fillColor: [197, 248, 42], textColor: [16, 17, 20], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [244, 245, 240] },
      margin: { left: 40, right: 40 },
    });
    y = (doc as any).lastAutoTable.finalY + 20;
    if (y > 500) { doc.addPage(); y = 40; }
  }

  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(i + ' / ' + total, doc.internal.pageSize.getWidth() - 40, doc.internal.pageSize.getHeight() - 20);
  }
  doc.save(filename + '.pdf');
  toast.success('PDF yuklandi');
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export async function createBackup(workspaceId: string) {
  const ws = await db.workspaces.get(workspaceId);
  if (!ws) return;
  const data: Record<string, any> = { schemaVersion: 1, exportedAt: Date.now(), workspace: ws };
  const tables = [
    'contacts','leads','tags','sources','pipelines','stageTransitions',
    'campaigns','campaignExpenses','funnels','funnelEvents',
    'forms','formSubmissions','landingPages','touchpoints',
    'conversionEvents','revenueRecords','scoringRules','scoreEvents',
    'automations','automationRuns','tasks','notes','inboxItems',
    'messageTemplates','experiments','experimentAssignments',
    'consentRecords','segments',
  ];
  for (const t of tables) {
    try {
      const arr = await (db as any)[t].where('workspaceId').equals(workspaceId).toArray();
      data[t] = arr;
    } catch { data[t] = []; }
  }
  exportJSON(data, 'leadbot-backup-' + new Date().toISOString().slice(0,10));
}

export async function restoreBackup(file: File, workspaceId: string) {
  const text = await file.text();
  const data = JSON.parse(text);
  if (data.schemaVersion !== 1) { toast.error('Noto\'g\'ri schema versiyasi'); return; }
  if (!data.workspace) { toast.error('Workspace yo\'q'); return; }
  for (const key of Object.keys(data)) {
    if (Array.isArray(data[key])) {
      data[key] = data[key].map((r: any) => ({ ...r, workspaceId }));
    }
  }
  const tables = Object.keys(data).filter(k => Array.isArray(data[k]));
  for (const t of tables) {
    try { await (db as any)[t].bulkPut(data[t]); } catch {}
  }
  toast.success('Backup tiklandi: ' + tables.length + ' jadval');
}
