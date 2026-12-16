'use client';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/db/repositories';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { LUMO_COMMANDS } from '@/lib/engines/lumo-bot';
import Link from 'next/link';

export default function BotStudioPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [config, setConfig] = useState({ name: 'Lumo', welcome: 'Salom! Men Lumo — LeadBot assistentiman.' });

  useEffect(() => { db.workspaces.toArray().then(ws => { if (ws.length > 0) setWorkspaceId(ws[0].id); }); }, []);

  function save() {
    toast.success('Bot sozlamalari saqlandi (simulyatsiya runtime ishlatadi)');
  }

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-4xl p-3 sm:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-heading font-bold">Bot Studio — Lumo</h1>
          <Button asChild><Link href="/bot-simulator">Simulyatorni ochish →</Link></Button>
        </div>

        <Card>
          <CardHeader><CardTitle>Bot identifikatsiyasi</CardTitle></CardHeader>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-center gap-4">
              <img src="/logos/lumo-avatar.svg" alt="Lumo" className="h-16 w-16" />
              <div>
                <div className="text-lg font-heading font-semibold">Lumo</div>
                <div className="text-xs text-text-secondary">Local deterministic assistant</div>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs text-text-secondary">Ism</label>
              <Input value={config.name} onChange={e => setConfig({ ...config, name: e.target.value })} />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader><CardTitle>Xush kelibsiz xabari</CardTitle></CardHeader>
          <textarea
            className="w-full rounded-lg border bg-bg-secondary p-2 text-sm"
            rows={3}
            value={config.welcome}
            onChange={e => setConfig({ ...config, welcome: e.target.value })}
          />
        </Card>

        <Card>
          <CardHeader><CardTitle>Buyruqlar</CardTitle></CardHeader>
          <div className="grid grid-cols-2 gap-2">
            {LUMO_COMMANDS.map(c => (
              <div key={c.command} className="rounded border p-2">
                <code className="text-xs text-lime font-mono">{c.command}</code>
                <span className="text-xs text-text-secondary ml-2">{c.label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader><CardTitle>Bot cheklovlari</CardTitle></CardHeader>
          <div className="text-xs text-text-secondary space-y-1">
            <p>✓ 100% local — hech qanday Telegram API ishlatilmaydi</p>
            <p>✓ Deterministik javoblar — AI yo'q</p>
            <p>✓ Lead yaratish IndexedDB orqali</p>
            <p>✗ Tashqi xabar yuborish yo'q</p>
            <p>✗ Webhook yo'q</p>
          </div>
        </Card>

        <Button onClick={save}>Saqlash</Button>
      </main>
    </>
  );
}
