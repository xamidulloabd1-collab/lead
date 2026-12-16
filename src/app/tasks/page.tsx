'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/db/repositories';
import { CommandBar } from '@/components/layout/command-bar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle2, Plus, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '@/lib/utils/format';

export default function TasksPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  useEffect(() => { db.workspaces.toArray().then(ws => { if (ws.length > 0) setWorkspaceId(ws[0].id); }); }, []);
  const tasks = useLiveQuery(() => workspaceId ? db.tasks.where('workspaceId').equals(workspaceId).reverse().sortBy('createdAt') : [], [workspaceId]) || [];

  async function createTask() {
    if (!workspaceId || !title.trim()) return;
    await db.tasks.add({
      id: generateId('tsk'), workspaceId, title, status: 'open', priority,
      createdAt: Date.now(), isSample: false,
    });
    setTitle('');
    toast.success('Vazifa yaratildi');
  }

  async function toggle(taskId: string, status: string) {
    await db.tasks.update(taskId, {
      status: status === 'completed' ? 'open' : 'completed',
      completedAt: status === 'completed' ? undefined : Date.now(),
    });
  }

  const open = tasks.filter(t => t.status !== 'completed');
  const done = tasks.filter(t => t.status === 'completed');

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-4xl p-3 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-heading font-bold mb-6">Vazifalar</h1>
        <Card className="mb-6">
          <div className="flex gap-2">
            <Input placeholder="Yangi vazifa..." value={title} onChange={e => setTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && createTask()} />
            <select value={priority} onChange={e => setPriority(e.target.value as any)} className="rounded-lg border bg-bg-secondary px-2 text-sm">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
            <Button onClick={createTask}><Plus className="h-4 w-4" /></Button>
          </div>
        </Card>

        <div className="space-y-4">
          <div>
            <h2 className="text-sm font-heading font-semibold mb-2 text-text-secondary uppercase">Ochiq ({open.length})</h2>
            <div className="space-y-1">
              {open.map(t => (
                <div key={t.id} className="flex items-center gap-2 rounded-lg border bg-bg-secondary p-3">
                  <button onClick={() => toggle(t.id, t.status)} className="h-5 w-5 rounded border-2 flex items-center justify-center hover:border-lime" />
                  <span className="flex-1 text-sm">{t.title}</span>
                  <span className={`text-xs px-2 py-0.5 rounded ${t.priority === 'high' ? 'bg-red-500/20 text-red-500' : t.priority === 'medium' ? 'bg-action/20 text-action' : 'bg-bg-tertiary text-text-secondary'}`}>{t.priority}</span>
                </div>
              ))}
              {open.length === 0 && <div className="text-sm text-text-secondary py-4 text-center">Ochiq vazifalar yo'q</div>}
            </div>
          </div>
          {done.length > 0 && (
            <div>
              <h2 className="text-sm font-heading font-semibold mb-2 text-text-secondary uppercase">Bajarilgan ({done.length})</h2>
              <div className="space-y-1">
                {done.map(t => (
                  <div key={t.id} className="flex items-center gap-2 rounded-lg border bg-bg-secondary p-3 opacity-60">
                    <button onClick={() => toggle(t.id, t.status)} className="h-5 w-5 rounded bg-lime border-lime flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-carbon" />
                    </button>
                    <span className="flex-1 text-sm line-through">{t.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
