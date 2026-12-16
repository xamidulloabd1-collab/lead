'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatRelative } from '@/lib/utils/format';
import { Users, Filter, TrendingUp, Target, CheckCircle2, Clock } from 'lucide-react';
import Link from 'next/link';

export default function CommandCenterPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  useEffect(() => {
    db.workspaces.toArray().then((ws) => {
      if (ws.length > 0) setWorkspaceId(ws[0].id);
    });
  }, []);

  const leads = useLiveQuery(
    () => workspaceId ? db.leads.where('workspaceId').equals(workspaceId).toArray() : [],
    [workspaceId]
  ) || [];
  const tasks = useLiveQuery(
    () => workspaceId ? db.tasks.where('workspaceId').equals(workspaceId).toArray() : [],
    [workspaceId]
  ) || [];
  const campaigns = useLiveQuery(
    () => workspaceId ? db.campaigns.where('workspaceId').equals(workspaceId).toArray() : [],
    [workspaceId]
  ) || [];

  const activeLeads = leads.filter(l => l.status === 'active');
  const wonLeads = leads.filter(l => l.status === 'won');
  const totalValue = activeLeads.reduce((s, l) => s + l.estimatedValue, 0);
  const openTasks = tasks.filter(t => t.status === 'open');
  const activeCampaigns = campaigns.filter(c => c.status === 'active');

  const stats = [
    { label: 'Faol lead\'lar', value: activeLeads.length, icon: Users, color: 'text-lime' },
    { label: 'Yopilgan bitimlar', value: wonLeads.length, icon: CheckCircle2, color: 'text-lime' },
    { label: 'Imkoniyat qiymati', value: formatCurrency(totalValue), icon: TrendingUp, color: 'text-signal' },
    { label: 'Ochiq vazifalar', value: openTasks.length, icon: Clock, color: 'text-action' },
  ];

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-7xl p-3 sm:p-6">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-heading font-bold">Conversion Command Center</h1>
          <p className="text-sm text-text-secondary mt-1">Real vaqt operatsion ko'rinish</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <Card key={i}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs text-text-secondary mb-1">{s.label}</div>
                    <div className="text-2xl font-mono-metric font-semibold">{s.value}</div>
                  </div>
                  <Icon className={`h-5 w-5 ${s.color}`} />
                </div>
              </Card>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>So'nggi lead'lar</CardTitle>
              <Link href="/leads" className="text-xs text-lime hover:underline">Barchasi →</Link>
            </CardHeader>
            {leads.length === 0 ? (
              <div className="text-sm text-text-secondary py-8 text-center">
                Hali lead'lar yo'q. <Link href="/leads?new=1" className="text-lime">Yaratish →</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {leads.sort((a, b) => b.createdAt - a.createdAt).slice(0, 5).map((lead) => (
                  <Link key={lead.id} href={`/leads/${lead.id}`} className="flex items-center justify-between rounded-lg p-2 hover:bg-bg-tertiary">
                    <div>
                      <div className="text-sm font-medium">{lead.displayName}</div>
                      <div className="text-xs text-text-secondary">{formatRelative(lead.createdAt)}</div>
                    </div>
                    <div className="text-xs font-mono-metric text-text-secondary">
                      {lead.score}pt
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Faol kampaniyalar</CardTitle>
              <Link href="/campaigns" className="text-xs text-lime hover:underline">Barchasi →</Link>
            </CardHeader>
            {activeCampaigns.length === 0 ? (
              <div className="text-sm text-text-secondary py-8 text-center">
                Hozircha faol kampaniya yo'q.
              </div>
            ) : (
              <div className="space-y-2">
                {activeCampaigns.slice(0, 5).map((c) => (
                  <Link key={c.id} href={`/campaigns/${c.id}`} className="flex items-center justify-between rounded-lg p-2 hover:bg-bg-tertiary">
                    <div>
                      <div className="text-sm font-medium">{c.name}</div>
                      <div className="text-xs text-text-secondary">{c.channel}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </main>
    </>
  );
}
