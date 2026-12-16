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

export default function CapturePage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  useEffect(() => {
    db.workspaces.toArray().then((ws) => { if (ws.length > 0) setWorkspaceId(ws[0].id); });
  }, []);

  const forms = useLiveQuery(
    () => workspaceId ? db.forms.where('workspaceId').equals(workspaceId).toArray() : [],
    [workspaceId]
  ) || [];
  const pages = useLiveQuery(
    () => workspaceId ? db.landingPages.where('workspaceId').equals(workspaceId).toArray() : [],
    [workspaceId]
  ) || [];

  async function createForm() {
    if (!workspaceId) return;
    const id = generateId('frm');
    await db.forms.add({
      id,
      workspaceId,
      name: 'Yangi forma',
      fields: [
        { id: generateId('fld'), type: 'short_text', label: { uz: 'Ism', ru: 'Имя', en: 'Name' }, required: true, order: 0 },
        { id: generateId('fld'), type: 'email', label: { uz: 'Email', ru: 'Email', en: 'Email' }, required: false, order: 1 },
        { id: generateId('fld'), type: 'phone', label: { uz: 'Telefon', ru: 'Телефон', en: 'Phone' }, required: false, order: 2 },
      ],
      logic: [],
      settings: { successMessage: { uz: 'Rahmat!', ru: 'Спасибо!', en: 'Thank you!' }, tags: [] },
      status: 'draft',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isSample: false,
    });
    toast.success('Forma yaratildi');
  }

  async function deleteForm(id: string) {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return;
    await db.forms.delete(id);
    toast.success('O\'chirildi');
  }

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-7xl p-3 sm:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-heading font-bold">Capture Studio</h1>
            <p className="text-sm text-text-secondary mt-1">Lead capture formalar va landing sahifalar</p>
          </div>
          <Button onClick={createForm}><Plus className="h-4 w-4" /> Yangi forma</Button>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-heading font-semibold mb-3">Formalar ({forms.length})</h2>
          {forms.length === 0 ? (
            <Card>
              <div className="text-center py-8 text-text-secondary text-sm">
                Formalar yo'q. <Button size="sm" onClick={createForm} variant="outline" className="ml-2">Yaratish</Button>
              </div>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {forms.map(f => (
                <Card key={f.id}>
                  <CardHeader>
                    <CardTitle>{f.name}</CardTitle>
                    <Button size="sm" variant="ghost" onClick={() => deleteForm(f.id)}>
                      <Trash2 className="h-3 w-3 text-red-500" />
                    </Button>
                  </CardHeader>
                  <div className="text-xs text-text-secondary mb-3">{f.fields.length} maydon</div>
                  <div className="flex items-center gap-2 mb-4">
                    <Badge className={f.status === 'published' ? 'bg-lime text-carbon' : 'bg-bg-tertiary text-text-secondary'}>
                      {f.status}
                    </Badge>
                    <span className="text-xs text-text-secondary">{formatRelative(f.updatedAt)}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1" asChild>
                      <Link href={`/capture/forms/${f.id}`}>Tahrirlash</Link>
                    </Button>
                    <Button size="sm" className="flex-1" asChild>
                      <Link href={`/preview/${f.id}`}>Ko'rish</Link>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-heading font-semibold mb-3">Landing sahifalar ({pages.length})</h2>
          {pages.length === 0 ? (
            <Card>
              <div className="text-center py-8 text-text-secondary text-sm">
                Landing sahifalar yo'q.
              </div>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pages.map(p => (
                <Card key={p.id}>
                  <CardHeader>
                    <CardTitle>{p.name}</CardTitle>
                  </CardHeader>
                  <div className="text-xs text-text-secondary mb-3">{p.sections.length} bo'lim</div>
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <Link href={`/capture/pages/${p.id}`}>Tahrirlash</Link>
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
