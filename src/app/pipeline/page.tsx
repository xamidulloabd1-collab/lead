'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';
import { CommandBar } from '@/components/layout/command-bar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils/format';
import { toast } from 'sonner';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { generateId } from '@/lib/db/repositories';

export default function PipelinePage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  useEffect(() => {
    db.workspaces.toArray().then((ws) => {
      if (ws.length > 0) setWorkspaceId(ws[0].id);
    });
  }, []);

  const pipelines = useLiveQuery(
    () => workspaceId ? db.pipelines.where('workspaceId').equals(workspaceId).toArray() : [],
    [workspaceId]
  ) || [];
  const leads = useLiveQuery(
    () => workspaceId ? db.leads.where('workspaceId').equals(workspaceId).toArray() : [],
    [workspaceId]
  ) || [];

  async function createPipeline() {
    if (!workspaceId) return;
    const id = generateId('pipe');
    const stages = [
      { id: generateId('stg'), name: 'Yangi', color: '#2563EB', order: 0, isTerminal: false, stageType: 'open' as const },
      { id: generateId('stg'), name: "Bog'landi", color: '#FF7849', order: 1, isTerminal: false, stageType: 'open' as const },
      { id: generateId('stg'), name: 'Malakali', color: '#C5F82A', order: 2, isTerminal: false, stageType: 'open' as const },
      { id: generateId('stg'), name: 'Taklif', color: '#C5F82A', order: 3, isTerminal: false, stageType: 'open' as const },
      { id: generateId('stg'), name: 'Yopildi', color: '#10B981', order: 4, isTerminal: true, stageType: 'won' as const },
    ];
    await db.pipelines.add({
      id, workspaceId, name: 'Asosiy pipeline', stages, isDefault: true, createdAt: Date.now(),
    });
    toast.success('Pipeline yaratildi');
  }

  async function moveLead(leadId: string, toStageId: string) {
    const lead = await db.leads.get(leadId);
    if (!lead) return;
    const pipeline = pipelines.find(p => p.id === lead.pipelineId);
    if (!pipeline) return;
    const targetStage = pipeline.stages.find(s => s.id === toStageId);
    if (!targetStage) return;

    await db.transaction('rw', [db.leads, db.stageTransitions], async () => {
      await db.stageTransitions.add({
        id: generateId('trn'), leadId, fromStageId: lead.stageId, toStageId, timestamp: Date.now(),
      });
      await db.leads.update(leadId, {
        stageId: toStageId,
        status: targetStage.stageType === 'won' ? 'won' : targetStage.stageType === 'lost' ? 'lost' : 'active',
        updatedAt: Date.now(),
      });
    });
    toast.success(`${lead.displayName} → ${targetStage.name}`);
  }

  if (pipelines.length === 0) {
    return (
      <>
        <CommandBar />
        <main className="mx-auto max-w-7xl p-3 sm:p-6">
          <div className="text-center py-16 sm:py-20">
            <h1 className="text-xl sm:text-xl sm:text-2xl font-heading font-bold mb-4">Pipeline yaratish</h1>
            <p className="text-sm text-text-secondary mb-6">Lead'larni bosqichlar bo'yicha boshqarish uchun pipeline yarating</p>
            <Button onClick={createPipeline} size="lg"><Plus className="h-5 w-5" /> Pipeline yaratish</Button>
          </div>
        </main>
      </>
    );
  }

  const pipeline = pipelines.find(p => p.isDefault) || pipelines[0];

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-full p-3 sm:p-6">
        <div className="mb-4">
          <h1 className="text-xl sm:text-xl sm:text-2xl font-heading font-bold">Pipeline · {pipeline.name}</h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">Lead'larni bosqichga o'tkazing</p>
        </div>

        {/* Mobile: vertical stages */}
        <div className="lg:hidden space-y-4">
          {pipeline.stages.map((stage) => {
            const stageLeads = leads.filter(l => l.stageId === stage.id && l.status !== 'archived');
            const totalValue = stageLeads.reduce((s, l) => s + l.estimatedValue, 0);
            return (
              <div key={stage.id} className="rounded-xl border bg-bg-secondary p-3">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: stage.color }} />
                    <span className="font-heading font-semibold text-sm">{stage.name}</span>
                    <Badge className="bg-bg-tertiary text-text-secondary">{stageLeads.length}</Badge>
                  </div>
                  <span className="text-xs font-mono-metric text-text-secondary">{formatCurrency(totalValue)}</span>
                </div>
                <div className="space-y-2">
                  {stageLeads.map((lead) => (
                    <div key={lead.id} className="rounded-lg border bg-bg-primary p-3">
                      <Link href={`/leads/${lead.id}`} className="block">
                        <div className="font-medium text-sm mb-1">{lead.displayName}</div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono-metric">{formatCurrency(lead.estimatedValue)}</span>
                          <span className="font-mono-metric text-lime">{lead.score}pt</span>
                        </div>
                      </Link>
                      <div className="mt-2 flex gap-1 flex-wrap">
                        {pipeline.stages.filter(s => s.id !== stage.id).slice(0, 2).map(s => (
                          <button key={s.id} onClick={() => moveLead(lead.id, s.id)}
                            className="text-[10px] px-2 py-0.5 rounded bg-bg-tertiary hover:bg-lime hover:text-carbon transition-colors">
                            → {s.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  {stageLeads.length === 0 && <div className="text-xs text-text-secondary text-center py-3">Bo'sh</div>}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop: horizontal kanban */}
        <div className="hidden lg:block overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-max">
            {pipeline.stages.map((stage) => {
              const stageLeads = leads.filter(l => l.stageId === stage.id && l.status !== 'archived');
              const totalValue = stageLeads.reduce((s, l) => s + l.estimatedValue, 0);
              return (
                <div key={stage.id} className="w-80 flex-shrink-0 rounded-xl border bg-bg-secondary p-3">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: stage.color }} />
                      <span className="font-heading font-semibold text-sm">{stage.name}</span>
                      <Badge className="bg-bg-tertiary text-text-secondary">{stageLeads.length}</Badge>
                    </div>
                  </div>
                  <div className="text-xs text-text-secondary mb-3 font-mono-metric">{formatCurrency(totalValue)}</div>
                  <div className="space-y-2">
                    {stageLeads.map((lead) => (
                      <div key={lead.id} className="rounded-lg border bg-bg-primary p-3 hover:shadow-md transition-shadow">
                        <Link href={`/leads/${lead.id}`} className="block">
                          <div className="font-medium text-sm mb-1">{lead.displayName}</div>
                          <div className="text-xs text-text-secondary mb-2">{lead.company || lead.email || '—'}</div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono-metric">{formatCurrency(lead.estimatedValue)}</span>
                            <span className="font-mono-metric text-lime">{lead.score}pt</span>
                          </div>
                        </Link>
                        <div className="mt-2 flex gap-1 flex-wrap">
                          {pipeline.stages.filter(s => s.id !== stage.id).map(s => (
                            <button key={s.id} onClick={() => moveLead(lead.id, s.id)}
                              className="text-[10px] px-2 py-0.5 rounded bg-bg-tertiary hover:bg-lime hover:text-carbon transition-colors"
                              title={`${s.name} ga o'tkazish`}>
                              → {s.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    {stageLeads.length === 0 && <div className="text-xs text-text-secondary text-center py-4">Bo'sh</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
}
