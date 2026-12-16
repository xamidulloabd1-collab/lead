'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';
import { generateId, getScoreLabel } from '@/lib/db/repositories';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { formatCurrency, formatRelative } from '@/lib/utils/format';

export default function LeadsPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', value: '' });

  useEffect(() => {
    db.workspaces.toArray().then((ws) => {
      if (ws.length > 0) setWorkspaceId(ws[0].id);
    });
  }, []);

  const leads = useLiveQuery(
    () => workspaceId ? db.leads.where('workspaceId').equals(workspaceId).reverse().sortBy('createdAt') : [],
    [workspaceId]
  ) || [];

  const filtered = leads.filter(l => {
    if (!query) return true;
    const q = query.toLowerCase();
    return l.displayName.toLowerCase().includes(q) || l.email?.toLowerCase().includes(q) || l.company?.toLowerCase().includes(q);
  });

  async function createLead() {
    if (!workspaceId || !form.name.trim()) { toast.error('Ism kiritilishi shart'); return; }
    const pipelines = await db.pipelines.where('workspaceId').equals(workspaceId).toArray();
    if (pipelines.length === 0) { toast.error('Avval pipeline yaratish kerak'); return; }
    const pipeline = pipelines[0];
    const firstStage = pipeline.stages[0];
    const now = Date.now();

    await db.leads.add({
      id: generateId('lead'),
      workspaceId,
      displayName: form.name,
      email: form.email || undefined,
      phone: form.phone || undefined,
      company: form.company || undefined,
      pipelineId: pipeline.id,
      stageId: firstStage.id,
      status: 'active',
      tags: [], score: 0,
      estimatedValue: form.value ? Number(form.value) : 0,
      currency: 'UZS',
      consentMarketing: false, consentContact: false,
      createdAt: now, updatedAt: now, isSample: false,
    });
    toast.success('Lead yaratildi');
    setForm({ name: '', email: '', phone: '', company: '', value: '' });
    setShowNew(false);
  }

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-7xl p-3 sm:p-6">
        <div className="mb-4 sm:mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-xl sm:text-2xl font-heading font-bold">Lead'lar</h1>
            <p className="text-xs sm:text-sm text-text-secondary mt-1">{leads.length} ta yozuv</p>
          </div>
          <Button size="sm" onClick={() => setShowNew(true)}>
            <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Yangi</span>
          </Button>
        </div>

        <div className="mb-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
          <Input placeholder="Qidirish..." className="pl-10" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>

        {filtered.length === 0 ? (
          <Card>
            <div className="text-center py-12 sm:py-16 text-text-secondary text-sm">
              Hali lead'lar yo'q
            </div>
          </Card>
        ) : (
          <>
            {/* Desktop table */}
            <Card className="hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b text-left text-xs uppercase text-text-secondary">
                    <tr>
                      <th className="py-2 px-3">Ism</th>
                      <th className="py-2 px-3">Email</th>
                      <th className="py-2 px-3">Kompaniya</th>
                      <th className="py-2 px-3">Ball</th>
                      <th className="py-2 px-3">Qiymat</th>
                      <th className="py-2 px-3">Yaratilgan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((lead) => {
                      const sc = getScoreLabel(lead.score);
                      return (
                        <tr key={lead.id} className="border-b hover:bg-bg-tertiary">
                          <td className="py-2 px-3">
                            <Link href={`/leads/${lead.id}`} className="font-medium hover:text-lime">{lead.displayName}</Link>
                          </td>
                          <td className="py-2 px-3 text-text-secondary">{lead.email || '—'}</td>
                          <td className="py-2 px-3 text-text-secondary">{lead.company || '—'}</td>
                          <td className="py-2 px-3">
                            <Badge style={{ backgroundColor: sc.color + '22', color: sc.color }}>{lead.score} · {sc.label}</Badge>
                          </td>
                          <td className="py-2 px-3 font-mono-metric text-xs">{formatCurrency(lead.estimatedValue, lead.currency)}</td>
                          <td className="py-2 px-3 text-xs text-text-secondary">{formatRelative(lead.createdAt)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Mobile cards */}
            <div className="md:hidden space-y-2">
              {filtered.map((lead) => {
                const sc = getScoreLabel(lead.score);
                return (
                  <Link key={lead.id} href={`/leads/${lead.id}`} className="block rounded-lg border bg-bg-secondary p-3 hover:border-lime">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-sm truncate">{lead.displayName}</div>
                        {lead.company && <div className="text-xs text-text-secondary truncate">{lead.company}</div>}
                        {lead.email && <div className="text-xs text-text-secondary truncate">{lead.email}</div>}
                      </div>
                      <Badge style={{ backgroundColor: sc.color + '22', color: sc.color }} className="shrink-0">
                        {lead.score}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-text-secondary">
                      <span className="font-mono-metric">{formatCurrency(lead.estimatedValue, lead.currency)}</span>
                      <span>{formatRelative(lead.createdAt)}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}

        {showNew && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={() => setShowNew(false)}>
            <Card className="w-full sm:max-w-md rounded-t-2xl sm:rounded-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <CardHeader><CardTitle>Yangi lead</CardTitle></CardHeader>
              <div className="space-y-3">
                <Input placeholder="Ism *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
                <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <Input placeholder="Telefon" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <Input placeholder="Kompaniya" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                <Input type="number" placeholder="Taxminiy qiymat (UZS)" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => setShowNew(false)}>Bekor</Button>
                  <Button className="flex-1" onClick={createLead}>Yaratish</Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>
    </>
  );
}
