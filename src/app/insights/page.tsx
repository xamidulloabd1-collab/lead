'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateMetrics } from '@/lib/engines/attribution';
import { formatCurrency, formatPercent, formatNumber } from '@/lib/utils/format';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';

export default function InsightsPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  useEffect(() => {
    db.workspaces.toArray().then(ws => { if (ws.length > 0) setWorkspaceId(ws[0].id); });
  }, []);

  const leads = useLiveQuery(
    () => workspaceId ? db.leads.where('workspaceId').equals(workspaceId).toArray() : [],
    [workspaceId]
  ) || [];
  const revenues = useLiveQuery(
    () => workspaceId ? db.revenueRecords.where('workspaceId').equals(workspaceId).toArray() : [],
    [workspaceId]
  ) || [];
  const expenses = useLiveQuery(async () => {
    if (!workspaceId) return [];
    const camps = await db.campaigns.where('workspaceId').equals(workspaceId).toArray();
    const campIds = camps.map(c => c.id);
    const all = await db.campaignExpenses.toArray();
    return all.filter(e => campIds.includes(e.campaignId));
  }, [workspaceId]) || [];
  const sources = useLiveQuery(
    () => workspaceId ? db.sources.where('workspaceId').equals(workspaceId).toArray() : [],
    [workspaceId]
  ) || [];

  const metrics = calculateMetrics(leads, revenues, expenses);

  // Source breakdown
  const sourceData = sources.map(s => ({
    name: s.name,
    leads: leads.filter(l => l.sourceId === s.id).length,
  })).filter(d => d.leads > 0);

  // Status breakdown
  const statusData = [
    { name: 'Active', value: leads.filter(l => l.status === 'active').length, color: '#2563EB' },
    { name: 'Won', value: leads.filter(l => l.status === 'won').length, color: '#C5F82A' },
    { name: 'Lost', value: leads.filter(l => l.status === 'lost').length, color: '#EF4444' },
  ].filter(d => d.value > 0);

  // Score distribution
  const scoreBuckets = [
    { bucket: '0-39', count: leads.filter(l => l.score <= 39).length },
    { bucket: '40-69', count: leads.filter(l => l.score >= 40 && l.score <= 69).length },
    { bucket: '70-100', count: leads.filter(l => l.score >= 70).length },
  ];

  // Recent activity
  const recent = leads.sort((a, b) => b.createdAt - a.createdAt).slice(0, 10).map(l => ({
    date: new Date(l.createdAt).toLocaleDateString('uz-UZ', { month: 'short', day: 'numeric' }),
    count: 1,
  }));

  const KPI = [
    { label: 'Lead\'lar', value: formatNumber(metrics.uniqueLeads), hint: 'unikal' },
    { label: 'Malakali', value: formatNumber(metrics.qualified), hint: `${formatPercent(metrics.qualificationRate)}` },
    { label: 'Yopilgan', value: formatNumber(metrics.won), hint: `${formatPercent(metrics.winRate)} win rate` },
    { label: 'Daromad', value: formatCurrency(metrics.totalRevenue), hint: 'jami' },
    { label: 'Xarajat', value: formatCurrency(metrics.totalSpending), hint: 'marketing' },
    { label: 'CPL', value: formatCurrency(metrics.costPerLead), hint: 'cost/lead' },
  ];

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-7xl p-3 sm:p-6">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-heading font-bold">Conversion Intelligence</h1>
          <p className="text-sm text-text-secondary mt-1">Real local data analytics</p>
        </div>

        <div className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6 mb-6">
          {KPI.map((k, i) => (
            <Card key={i}>
              <div className="text-xs text-text-secondary mb-1">{k.label}</div>
              <div className="text-xl font-mono-metric font-bold">{k.value}</div>
              <div className="text-xs text-text-secondary mt-1">{k.hint}</div>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <Card>
            <CardHeader><CardTitle>Manba bo'yicha lead'lar</CardTitle></CardHeader>
            {sourceData.length === 0 ? (
              <div className="text-center py-8 text-text-secondary text-sm">Ma'lumot yo'q</div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={sourceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="leads" fill="#C5F82A" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card>
            <CardHeader><CardTitle>Status taqsimoti</CardTitle></CardHeader>
            {statusData.length === 0 ? (
              <div className="text-center py-8 text-text-secondary text-sm">Ma'lumot yo'q</div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {statusData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Ball taqsimoti</CardTitle></CardHeader>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={scoreBuckets}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="bucket" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#FF7849" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <CardHeader><CardTitle>Metric xulosasi</CardTitle></CardHeader>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-text-secondary">Lead konversiya:</span><span className="font-mono-metric">{formatPercent(metrics.leadConversionRate)}</span></div>
              <div className="flex justify-between"><span className="text-text-secondary">Malakalash darajasi:</span><span className="font-mono-metric">{formatPercent(metrics.qualificationRate)}</span></div>
              <div className="flex justify-between"><span className="text-text-secondary">Win rate:</span><span className="font-mono-metric">{formatPercent(metrics.winRate)}</span></div>
              <div className="flex justify-between"><span className="text-text-secondary">ROAS:</span><span className="font-mono-metric">{metrics.totalSpending > 0 ? metrics.roas.toFixed(2) + 'x' : '—'}</span></div>
              <div className="border-t pt-2 mt-2 text-xs text-text-secondary">
                Barcha ko'rsatkichlar real IndexedDB ma'lumotlaridan
              </div>
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}
