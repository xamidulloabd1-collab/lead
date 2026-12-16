'use client';
import { useParams, useRouter } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';
import { generateId, calculateLeadScore, getScoreLabel } from '@/lib/db/repositories';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatRelative, formatDate } from '@/lib/utils/format';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const leadId = params.id as string;
  const [taskTitle, setTaskTitle] = useState('');
  const [noteText, setNoteText] = useState('');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showNoteForm, setShowNoteForm] = useState(false);

  const lead = useLiveQuery(() => db.leads.get(leadId), [leadId]);
  const pipeline = useLiveQuery(
    () => lead ? db.pipelines.get(lead.pipelineId) : undefined,
    [lead?.pipelineId]
  );
  const tasks = useLiveQuery(
    () => db.tasks.where('leadId').equals(leadId).reverse().sortBy('createdAt'),
    [leadId]
  ) || [];
  const notes = useLiveQuery(
    () => db.notes.where('leadId').equals(leadId).reverse().sortBy('createdAt'),
    [leadId]
  ) || [];
  const transitions = useLiveQuery(
    () => db.stageTransitions.where('leadId').equals(leadId).reverse().sortBy('timestamp'),
    [leadId]
  ) || [];
  const scoreEvents = useLiveQuery(
    () => db.scoreEvents.where('leadId').equals(leadId).reverse().sortBy('timestamp'),
    [leadId]
  ) || [];

  if (!lead) {
    return (
      <>
        <CommandBar />
        <main className="mx-auto max-w-7xl p-3 sm:p-6">
          <div className="text-center py-20 text-text-secondary">Lead topilmadi</div>
        </main>
      </>
    );
  }

  async function changeStage(toStageId: string) {
    if (!lead || !pipeline) return;
    const target = pipeline.stages.find(s => s.id === toStageId);
    if (!target) return;
    await db.transaction('rw', [db.leads, db.stageTransitions, db.domainEvents], async () => {
      await db.stageTransitions.add({
        id: generateId('trn'), leadId,
        fromStageId: lead.stageId, toStageId, timestamp: Date.now(),
      });
      await db.leads.update(leadId, {
        stageId: toStageId,
        status: target.stageType === 'won' ? 'won' : target.stageType === 'lost' ? 'lost' : 'active',
        updatedAt: Date.now(),
      });
      await db.domainEvents.add({
        id: generateId('evt'),
        type: 'LeadStageChanged',
        aggregateId: leadId,
        aggregateType: 'Lead',
        payload: { from: lead.stageId, to: toStageId },
        timestamp: Date.now(),
      });
    });
    toast.success('Bosqich: ' + target.name);
  }

  async function createTask() {
    if (!taskTitle.trim()) return;
    await db.tasks.add({
      id: generateId('tsk'),
      workspaceId: lead!.workspaceId,
      leadId, title: taskTitle,
      status: 'open', priority: 'medium',
      createdAt: Date.now(), isSample: false,
    });
    setTaskTitle('');
    setShowTaskForm(false);
    toast.success('Vazifa yaratildi');
  }

  async function toggleTask(taskId: string, currentStatus: string) {
    await db.tasks.update(taskId, {
      status: currentStatus === 'completed' ? 'open' : 'completed',
      completedAt: currentStatus === 'completed' ? undefined : Date.now(),
    });
  }

  async function addNote() {
    if (!noteText.trim()) return;
    await db.notes.add({
      id: generateId('nte'), leadId, content: noteText, createdAt: Date.now(),
    });
    setNoteText('');
    setShowNoteForm(false);
    toast.success('Izoh qoshildi');
  }

  async function recalculateScore() {
    try {
      const result = await calculateLeadScore(leadId);
      toast.success('Ball: ' + result.score);
    } catch (e) {
      toast.error('Xatolik');
    }
  }

  async function deleteLead() {
    if (!confirm('Leadni ochirishni tasdiqlaysizmi?')) return;
    await db.leads.delete(leadId);
    toast.success('Ochirildi');
    router.push('/leads');
  }

  const sc = getScoreLabel(lead.score);
  const currentStage = pipeline?.stages.find(s => s.id === lead.stageId);

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-7xl p-3 sm:p-6">
        <div className="mb-4 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => router.push('/leads')}>
            <ArrowLeft className="h-4 w-4" /> Orqaga
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-xl sm:text-xl sm:text-2xl font-heading font-bold">{lead.displayName}</h1>
                  <div className="mt-1 text-sm text-text-secondary">{lead.company || '-'}</div>
                </div>
                <Button variant="ghost" size="sm" onClick={deleteLead}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                {lead.email && <div><span className="text-text-secondary">Email:</span> {lead.email}</div>}
                {lead.phone && <div><span className="text-text-secondary">Telefon:</span> {lead.phone}</div>}
                <div><span className="text-text-secondary">Qiymat:</span> <span className="font-mono-metric">{formatCurrency(lead.estimatedValue, lead.currency)}</span></div>
                <div><span className="text-text-secondary">Bosqich:</span>{' '}
                  {currentStage && <Badge style={{ backgroundColor: currentStage.color + '22', color: currentStage.color }}>{currentStage.name}</Badge>}
                </div>
                <div><span className="text-text-secondary">Status:</span> {lead.status}</div>
                <div><span className="text-text-secondary">Yaratilgan:</span> {formatDate(lead.createdAt)}</div>
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Lead scoring</CardTitle>
                <Button size="sm" variant="outline" onClick={recalculateScore}>Qayta hisoblash</Button>
              </CardHeader>
              <div className="flex items-center gap-4 mb-3">
                <div className="text-4xl font-mono-metric font-bold" style={{ color: sc.color }}>{lead.score}</div>
                <div>
                  <Badge style={{ backgroundColor: sc.color + '22', color: sc.color }}>{sc.label}</Badge>
                  <div className="text-xs text-text-secondary mt-1">Maksimal 100</div>
                </div>
              </div>
              {scoreEvents.length > 0 && (
                <div className="border-t pt-3 space-y-1">
                  <div className="text-xs text-text-secondary mb-2">Ball tarixi:</div>
                  {scoreEvents.slice(0, 5).map(ev => (
                    <div key={ev.id} className="flex justify-between text-xs">
                      <span>{ev.reason}</span>
                      <span className="font-mono-metric text-lime">+{ev.points}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Izohlar ({notes.length})</CardTitle>
                <Button size="sm" variant="outline" onClick={() => setShowNoteForm(!showNoteForm)}>
                  <Plus className="h-3 w-3" /> Qoshish
                </Button>
              </CardHeader>
              {showNoteForm && (
                <div className="mb-3 space-y-2">
                  <textarea
                    className="w-full rounded-lg border bg-bg-secondary p-2 text-sm"
                    rows={3}
                    placeholder="Izoh yozing..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                  />
                  <Button size="sm" onClick={addNote}>Saqlash</Button>
                </div>
              )}
              <div className="space-y-2">
                {notes.map(n => (
                  <div key={n.id} className="rounded-lg bg-bg-tertiary p-2">
                    <div className="text-sm">{n.content}</div>
                    <div className="text-xs text-text-secondary mt-1">{formatRelative(n.createdAt)}</div>
                  </div>
                ))}
                {notes.length === 0 && <div className="text-sm text-text-secondary text-center py-4">Izohlar yoq</div>}
              </div>
            </Card>

            <Card>
              <CardHeader><CardTitle>Faoliyat tarixi</CardTitle></CardHeader>
              <div className="space-y-2">
                {transitions.map(tr => {
                  const fromStage = pipeline?.stages.find(s => s.id === tr.fromStageId);
                  const toStage = pipeline?.stages.find(s => s.id === tr.toStageId);
                  return (
                    <div key={tr.id} className="flex items-center gap-2 text-sm">
                      <div className="h-2 w-2 rounded-full bg-lime" />
                      <span className="text-text-secondary">{formatRelative(tr.timestamp)}</span>
                      <span>{(fromStage?.name || '?') + ' → ' + (toStage?.name || '?')}</span>
                    </div>
                  );
                })}
                {transitions.length === 0 && <div className="text-sm text-text-secondary text-center py-4">Tarix bosh</div>}
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Bosqichni ozgartirish</CardTitle></CardHeader>
              <div className="space-y-1">
                {pipeline?.stages.map(stage => (
                  <button
                    key={stage.id}
                    onClick={() => changeStage(stage.id)}
                    disabled={stage.id === lead.stageId}
                    className={'w-full text-left rounded-lg px-3 py-2 text-sm transition-colors ' + (
                      stage.id === lead.stageId ? 'bg-lime text-carbon font-medium cursor-default' : 'hover:bg-bg-tertiary'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{ backgroundColor: stage.color }} />
                      {stage.name}
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Vazifalar ({tasks.length})</CardTitle>
                <Button size="sm" variant="outline" onClick={() => setShowTaskForm(!showTaskForm)}>
                  <Plus className="h-3 w-3" /> Yangi
                </Button>
              </CardHeader>
              {showTaskForm && (
                <div className="mb-3 space-y-2">
                  <Input placeholder="Vazifa nomi" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} autoFocus />
                  <Button size="sm" onClick={createTask}>Yaratish</Button>
                </div>
              )}
              <div className="space-y-1">
                {tasks.map(task => (
                  <div key={task.id} className="flex items-center gap-2 rounded-lg p-2 hover:bg-bg-tertiary">
                    <button
                      onClick={() => toggleTask(task.id, task.status)}
                      className={'h-4 w-4 rounded border flex items-center justify-center ' + (task.status === 'completed' ? 'bg-lime border-lime' : '')}
                    >
                      {task.status === 'completed' && <CheckCircle2 className="h-3 w-3 text-carbon" />}
                    </button>
                    <span className={'text-sm flex-1 ' + (task.status === 'completed' ? 'line-through text-text-secondary' : '')}>{task.title}</span>
                  </div>
                ))}
                {tasks.length === 0 && <div className="text-sm text-text-secondary text-center py-4">Vazifalar yoq</div>}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}
