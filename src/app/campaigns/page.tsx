'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/db/repositories';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils/format';
import { Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function CampaignsPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: '', channel: 'Instagram', budget: '' });

  useEffect(() => {
    db.workspaces.toArray().then(ws => { if (ws.length > 0) setWorkspaceId(ws[0].id); });
  }, []);

  const campaigns = useLiveQuery(
    () => workspaceId ? db.campaigns.where('workspaceId').equals(workspaceId).reverse().sortBy('createdAt') : [],
    [workspaceId]
  ) || [];

  async function createCampaign() {
    if (!workspaceId || !form.name) { toast.error('Nom kerak'); return; }
    await db.campaigns.add({
      id: generateId('cmp'),
      workspaceId,
      name: form.name,
      channel: form.channel,
      plannedBudget: form.budget ? Number(form.budget) : 0,
      currency: 'UZS',
      status: 'draft',
      createdAt: Date.now(),
      isSample: false,
    });
    toast.success('Kampaniya yaratildi');
    setForm({ name: '', channel: 'Instagram', budget: '' });
    setShowNew(false);
  }

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-7xl p-3 sm:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-heading font-bold">Campaign Lab</h1>
            <p className="text-sm text-text-secondary mt-1">{campaigns.length} ta kampaniya</p>
          </div>
          <Button onClick={() => setShowNew(true)}><Plus className="h-4 w-4" /> Yangi</Button>
        </div>

        {campaigns.length === 0 ? (
          <Card>
            <div className="text-center py-16 text-text-secondary text-sm">Kampaniyalar yo'q</div>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {campaigns.map(c => (
              <Card key={c.id}>
                <CardHeader>
                  <CardTitle>{c.name}</CardTitle>
                </CardHeader>
                <div className="space-y-1 mb-3">
                  <div className="text-xs text-text-secondary">Kanal: {c.channel}</div>
                  <div className="text-xs text-text-secondary">Byudjet: {formatCurrency(c.plannedBudget)}</div>
                </div>
                <Badge className={
                  c.status === 'active' ? 'bg-lime text-carbon' :
                  c.status === 'completed' ? 'bg-signal text-white' :
                  'bg-bg-tertiary text-text-secondary'
                }>
                  {c.status}
                </Badge>
              </Card>
            ))}
          </div>
        )}

        {showNew && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowNew(false)}>
            <Card className="w-full max-w-md" onClick={e => e.stopPropagation()}>
              <CardHeader><CardTitle>Yangi kampaniya</CardTitle></CardHeader>
              <div className="space-y-3">
                <Input placeholder="Nomi *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
                <select className="w-full h-10 rounded border bg-bg-secondary px-3 text-sm" value={form.channel} onChange={e => setForm({ ...form, channel: e.target.value })}>
                  {['Instagram', 'Telegram', 'Facebook', 'Google', 'TikTok', 'Email', 'Other'].map(ch => <option key={ch}>{ch}</option>)}
                </select>
                <Input type="number" placeholder="Byudjet (UZS)" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} />
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setShowNew(false)}>Bekor</Button>
                  <Button className="flex-1" onClick={createCampaign}>Yaratish</Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>
    </>
  );
}
