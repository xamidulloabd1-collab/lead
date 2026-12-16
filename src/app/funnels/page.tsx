'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/db/repositories';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatRelative } from '@/lib/utils/format';

export default function FunnelsPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  useEffect(() => {
    db.workspaces.toArray().then((ws) => { if (ws.length > 0) setWorkspaceId(ws[0].id); });
  }, []);

  const funnels = useLiveQuery(
    () => workspaceId ? db.funnels.where('workspaceId').equals(workspaceId).reverse().sortBy('updatedAt') : [],
    [workspaceId]
  ) || [];

  async function createFunnel() {
    if (!workspaceId) return;
    const id = generateId('fnl');
    await db.funnels.add({
      id,
      workspaceId,
      name: 'Yangi voronka',
      description: '',
      status: 'draft',
      version: 1,
      nodes: [
        { id: generateId('nd'), type: 'traffic_source', label: 'Trafik', position: { x: 100, y: 100 }, config: {} },
        { id: generateId('nd'), type: 'lead_capture_form', label: 'Capture forma', position: { x: 400, y: 100 }, config: {} },
        { id: generateId('nd'), type: 'qualification', label: 'Malakalash', position: { x: 700, y: 100 }, config: {} },
        { id: generateId('nd'), type: 'conversion', label: 'Konversiya', position: { x: 1000, y: 100 }, config: {} },
      ],
      edges: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isSample: false,
    });
    toast.success('Voronka yaratildi');
  }

  async function deleteFunnel(id: string) {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return;
    await db.funnels.delete(id);
    toast.success('O\'chirildi');
  }

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-7xl p-3 sm:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-heading font-bold">Funnel Studio</h1>
            <p className="text-sm text-text-secondary mt-1">Vizual marketing voronkalar</p>
          </div>
          <Button onClick={createFunnel}>
            <Plus className="h-4 w-4" /> Yangi voronka
          </Button>
        </div>

        {funnels.length === 0 ? (
          <Card>
            <div className="text-center py-16">
              <h3 className="font-heading font-semibold mb-2">Voronkalar yo'q</h3>
              <p className="text-sm text-text-secondary mb-4">Birinchi marketing voronkangizni yarating</p>
              <Button onClick={createFunnel}><Plus className="h-4 w-4" /> Yaratish</Button>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {funnels.map(f => (
              <Card key={f.id}>
                <CardHeader>
                  <CardTitle>{f.name}</CardTitle>
                  <Button size="sm" variant="ghost" onClick={() => deleteFunnel(f.id)}>
                    <Trash2 className="h-3 w-3 text-red-500" />
                  </Button>
                </CardHeader>
                <div className="text-xs text-text-secondary mb-3">
                  {f.nodes.length} node · {f.edges.length} ulanish
                </div>
                <div className="flex items-center gap-2 mb-4">
                  <Badge className={
                    f.status === 'active' ? 'bg-lime text-carbon' :
                    f.status === 'draft' ? 'bg-bg-tertiary text-text-secondary' :
                    'bg-action/20 text-action'
                  }>
                    {f.status}
                  </Badge>
                  <span className="text-xs text-text-secondary">{formatRelative(f.updatedAt)}</span>
                </div>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={`/funnels/${f.id}`}>Tahrirlash</Link>
                </Button>
              </Card>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
