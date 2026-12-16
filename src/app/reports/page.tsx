'use client';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db/schema';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { exportPDF, exportXLSX, exportCSV } from '@/lib/engines/exports';
import { FileText, FileSpreadsheet, FileJson } from 'lucide-react';
import { formatCurrency } from '@/lib/utils/format';
import { toast } from 'sonner';

export default function ReportsPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [stats, setStats] = useState({ leads: 0, won: 0, revenue: 0, spending: 0 });

  useEffect(() => {
    db.workspaces.toArray().then(async ws => {
      if (ws.length === 0) return;
      const id = ws[0].id;
      setWorkspaceId(id);
      const [leads, revs, exps] = await Promise.all([
        db.leads.where('workspaceId').equals(id).toArray(),
        db.revenueRecords.where('workspaceId').equals(id).toArray(),
        db.campaignExpenses.toArray(),
      ]);
      setStats({
        leads: leads.length,
        won: leads.filter(l => l.status === 'won').length,
        revenue: revs.filter(r => r.type !== 'refund').reduce((s, r) => s + r.amount, 0),
        spending: exps.reduce((s, e) => s + e.amount, 0),
      });
    });
  }, []);

  async function generateFullPDF() {
    if (!workspaceId) return;
    const [leads, campaigns, campaigns2] = await Promise.all([
      db.leads.where('workspaceId').equals(workspaceId).toArray(),
      db.campaigns.where('workspaceId').equals(workspaceId).toArray(),
      db.revenueRecords.where('workspaceId').equals(workspaceId).toArray(),
    ]);
    await exportPDF('Marketing Report', [
      { heading: 'Summary', rows: [
        { metric: 'Lead\'lar', value: leads.length },
        { metric: 'Yopilgan', value: leads.filter(l => l.status === 'won').length },
        { metric: 'Daromad', value: formatCurrency(stats.revenue) },
        { metric: 'Xarajat', value: formatCurrency(stats.spending) },
      ]},
      { heading: 'Kampaniyalar', rows: campaigns.map(c => ({ name: c.name, channel: c.channel, budget: c.plannedBudget, status: c.status })) },
      { heading: 'Lead\'lar (top 50)', rows: leads.slice(0, 50).map(l => ({ name: l.displayName, score: l.score, status: l.status, value: l.estimatedValue })) },
    ], 'leadbot-full-report');
  }

  async function generateXLSX() {
    if (!workspaceId) return;
    const [leads, contacts, campaigns, tasks, revs] = await Promise.all([
      db.leads.where('workspaceId').equals(workspaceId).toArray(),
      db.contacts.where('workspaceId').equals(workspaceId).toArray(),
      db.campaigns.where('workspaceId').equals(workspaceId).toArray(),
      db.tasks.where('workspaceId').equals(workspaceId).toArray(),
      db.revenueRecords.where('workspaceId').equals(workspaceId).toArray(),
    ]);
    await exportXLSX([
      { name: 'Leads', rows: leads.map(l => ({ id: l.id, name: l.displayName, email: l.email, score: l.score, status: l.status, value: l.estimatedValue })) },
      { name: 'Contacts', rows: contacts.map(c => ({ id: c.id, name: c.name, email: c.email, phone: c.phone })) },
      { name: 'Campaigns', rows: campaigns.map(c => ({ id: c.id, name: c.name, channel: c.channel, budget: c.plannedBudget, status: c.status })) },
      { name: 'Tasks', rows: tasks.map(t => ({ id: t.id, title: t.title, status: t.status })) },
      { name: 'Revenue', rows: revs.map(r => ({ id: r.id, leadId: r.leadId, amount: r.amount, type: r.type, date: new Date(r.transactionDate).toISOString() })) },
    ], 'leadbot-full-export');
  }

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-4xl p-3 sm:p-6 space-y-6">
        <h1 className="text-xl sm:text-2xl font-heading font-bold">Hisobotlar</h1>
        <div className="grid gap-4 md:grid-cols-4">
          <Card><div className="text-xs text-text-secondary">Lead'lar</div><div className="text-2xl font-mono-metric">{stats.leads}</div></Card>
          <Card><div className="text-xs text-text-secondary">Yopilgan</div><div className="text-2xl font-mono-metric">{stats.won}</div></Card>
          <Card><div className="text-xs text-text-secondary">Daromad</div><div className="text-lg font-mono-metric">{formatCurrency(stats.revenue)}</div></Card>
          <Card><div className="text-xs text-text-secondary">Xarajat</div><div className="text-lg font-mono-metric">{formatCurrency(stats.spending)}</div></Card>
        </div>
        <Card>
          <CardHeader><CardTitle>Eksport</CardTitle></CardHeader>
          <div className="grid grid-cols-2 gap-3">
            <Button onClick={generateFullPDF} variant="outline"><FileText className="h-4 w-4" /> PDF hisobot</Button>
            <Button onClick={generateXLSX} variant="outline"><FileSpreadsheet className="h-4 w-4" /> XLSX (5 jadval)</Button>
          </div>
        </Card>
      </main>
    </>
  );
}
