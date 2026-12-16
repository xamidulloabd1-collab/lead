'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Segment } from '@/lib/db/schema';
import { generateId } from '@/lib/db/repositories';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Users, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const FIELDS = [
  { value: 'score', label: 'Ball', type: 'number' },
  { value: 'status', label: 'Status', type: 'string' },
  { value: 'estimatedValue', label: 'Qiymat', type: 'number' },
  { value: 'tags', label: 'Teg', type: 'array' },
];

export default function SegmentsPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState('');
  const [field, setField] = useState('score');
  const [operator, setOperator] = useState('>=');
  const [value, setValue] = useState('40');

  useEffect(() => { db.workspaces.toArray().then(ws => { if (ws.length > 0) setWorkspaceId(ws[0].id); }); }, []);
  const segments = useLiveQuery(() => workspaceId ? db.segments.where('workspaceId').equals(workspaceId).toArray() : [], [workspaceId]) || [];
  const leads = useLiveQuery(() => workspaceId ? db.leads.where('workspaceId').equals(workspaceId).toArray() : [], [workspaceId]) || [];

  function matchLead(seg: Segment, lead: any): boolean {
    if (seg.conditions.length === 0) return false;
    const results = seg.conditions.map(c => {
      const v = lead[c.field];
      switch (c.operator) {
        case '>=': return Number(v) >= Number(c.value);
        case '<=': return Number(v) <= Number(c.value);
        case '=': return String(v) === String(c.value);
        case '!=': return String(v) !== String(c.value);
        case 'includes': return Array.isArray(v) && v.includes(c.value);
        default: return false;
      }
    });
    return seg.logic === 'AND' ? results.every(Boolean) : results.some(Boolean);
  }

  async function createSegment() {
    if (!workspaceId || !name.trim()) { toast.error('Nom kerak'); return; }
    await db.segments.add({
      id: generateId('seg'), workspaceId, name, type: 'dynamic',
      conditions: [{ field, operator, value }],
      logic: 'AND',
      createdAt: Date.now(),
    });
    toast.success('Segment yaratildi');
    setName('');
    setShowNew(false);
  }

  async function deleteSegment(id: string) {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return;
    await db.segments.delete(id);
    toast.success('O\'chirildi');
  }

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-7xl p-3 sm:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div><h1 className="text-xl sm:text-2xl font-heading font-bold">Segmentlar</h1><p className="text-sm text-text-secondary mt-1">Dinamik guruhlash</p></div>
          <Button onClick={() => setShowNew(true)}><Plus className="h-4 w-4" /> Yangi segment</Button>
        </div>

        {segments.length === 0 ? (
          <Card><div className="text-center py-16 text-text-secondary text-sm">Segmentlar yo'q</div></Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {segments.map(seg => {
              const matched = leads.filter(l => matchLead(seg, l));
              return (
                <Card key={seg.id}>
                  <CardHeader>
                    <CardTitle>{seg.name}</CardTitle>
                    <Button size="sm" variant="ghost" onClick={() => deleteSegment(seg.id)}>
                      <Trash2 className="h-3 w-3 text-red-500" />
                    </Button>
                  </CardHeader>
                  <div className="text-xs text-text-secondary mb-3">
                    {seg.conditions.map((c, i) => (
                      <div key={i}>{c.field} {c.operator} {c.value}</div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-lime" />
                    <span className="font-mono-metric font-bold">{matched.length}</span>
                    <span className="text-text-secondary">ta mos</span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {showNew && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowNew(false)}>
            <Card className="w-full max-w-md" onClick={e => e.stopPropagation()}>
              <CardHeader><CardTitle>Yangi segment</CardTitle></CardHeader>
              <div className="space-y-3">
                <Input placeholder="Segment nomi *" value={name} onChange={e => setName(e.target.value)} autoFocus />
                <select value={field} onChange={e => setField(e.target.value)} className="w-full h-10 rounded-lg border bg-bg-secondary px-3 text-sm">
                  {FIELDS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
                <select value={operator} onChange={e => setOperator(e.target.value)} className="w-full h-10 rounded-lg border bg-bg-secondary px-3 text-sm">
                  <option value=">=">≥</option><option value="<=">≤</option><option value="=">=</option><option value="!=">≠</option><option value="includes">includes</option>
                </select>
                <Input placeholder="Qiymat" value={value} onChange={e => setValue(e.target.value)} />
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setShowNew(false)}>Bekor</Button>
                  <Button className="flex-1" onClick={createSegment}>Yaratish</Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>
    </>
  );
}
