'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Automation } from '@/lib/db/schema';
import { generateId } from '@/lib/db/repositories';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Play, Pause } from 'lucide-react';
import { toast } from 'sonner';
import { triggerAutomations } from '@/lib/engines/automation-runtime';

export default function AutomationsPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  useEffect(() => {
    db.workspaces.toArray().then(ws => { if (ws.length > 0) setWorkspaceId(ws[0].id); });
  }, []);

  const automations = useLiveQuery(
    () => workspaceId ? db.automations.where('workspaceId').equals(workspaceId).toArray() : [],
    [workspaceId]
  ) || [];

  async function createAutomation() {
    if (!workspaceId) return;
    const id = generateId('aut');
    const triggerId = generateId('nd');
    const condId = generateId('nd');
    const actionId = generateId('nd');
    const endId = generateId('nd');
    await db.automations.add({
      id,
      workspaceId,
      name: 'Yangi avtomatlashtirish',
      status: 'draft',
      version: 1,
      nodes: [
        { id: triggerId, type: 'trigger', label: 'Lead captured', position: { x: 100, y: 100 }, config: { eventType: 'LeadCaptured' } },
        { id: condId, type: 'condition', label: 'Source = Telegram', position: { x: 350, y: 100 }, config: { field: 'sourceId', operator: '=', value: '' } },
        { id: actionId, type: 'action', label: 'Add tag', position: { x: 600, y: 100 }, config: { actionType: 'add_tag', tag: 'telegram' } },
        { id: endId, type: 'end', label: 'End', position: { x: 850, y: 100 }, config: {} },
      ],
      edges: [
        { id: generateId('edg'), source: triggerId, target: condId },
        { id: generateId('edg'), source: condId, target: actionId, label: 'true' },
        { id: generateId('edg'), source: actionId, target: endId },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isSample: false,
    });
    toast.success('Avtomatlashtirish yaratildi');
  }

  async function toggleStatus(a: Automation) {
    await db.automations.update(a.id, {
      status: a.status === 'active' ? 'paused' : 'active',
      updatedAt: Date.now(),
    });
    toast.success(a.status === 'active' ? 'To\'xtatildi' : 'Faollashtirildi');
  }

  async function testRun() {
    await triggerAutomations('LeadCaptured', { event: 'LeadCaptured', leadId: undefined });
    toast.success('Test ishga tushirildi');
  }

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-7xl p-3 sm:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-heading font-bold">Automation Canvas</h1>
            <p className="text-sm text-text-secondary mt-1">Workflow avtomatlashtirish</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={testRun}>Test</Button>
            <Button onClick={createAutomation}><Plus className="h-4 w-4" /> Yangi</Button>
          </div>
        </div>

        {automations.length === 0 ? (
          <Card>
            <div className="text-center py-16 text-text-secondary text-sm">
              Avtomatlashtirishlar yo'q
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {automations.map(a => (
              <Card key={a.id}>
                <CardHeader>
                  <CardTitle>{a.name}</CardTitle>
                </CardHeader>
                <div className="text-xs text-text-secondary mb-2">{a.nodes.length} node · {a.edges.length} ulanish</div>
                <div className="flex items-center gap-2 mb-4">
                  <Badge className={a.status === 'active' ? 'bg-lime text-carbon' : 'bg-bg-tertiary text-text-secondary'}>
                    {a.status}
                  </Badge>
                </div>
                <Button size="sm" variant="outline" className="w-full" onClick={() => toggleStatus(a)}>
                  {a.status === 'active' ? <><Pause className="h-3 w-3" /> To'xtatish</> : <><Play className="h-3 w-3" /> Faollashtirish</>}
                </Button>
              </Card>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
