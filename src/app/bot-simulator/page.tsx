'use client';
import { useEffect, useState, useRef } from 'react';
import { db, BotSession, BotMessage } from '@/lib/db/schema';
import { generateId } from '@/lib/db/repositories';
import { processMessage, LUMO_COMMANDS } from '@/lib/engines/lumo-bot';
import { CommandBar } from '@/components/layout/command-bar';
import { Button } from '@/components/ui/button';
import { Send } from 'lucide-react';

export default function BotSimulatorPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<BotMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    db.workspaces.toArray().then(async ws => {
      if (ws.length === 0) return;
      const wsId = ws[0].id;
      setWorkspaceId(wsId);

      // Get or create session
      let sessions = await db.botSessions.where('botConfigId').equals('lumo').toArray();
      let session: BotSession;
      if (sessions.length === 0) {
        const sid = generateId('sess');
        session = {
          id: sid,
          botConfigId: 'lumo',
          state: 'welcome',
          language: 'uz',
          data: {},
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await db.botSessions.add(session);
      } else {
        session = sessions[0];
      }
      setSessionId(session.id);

      const msgs = await db.botMessages.where('sessionId').equals(session.id).sortBy('timestamp');
      setMessages(msgs);

      if (msgs.length === 0) {
        // Auto /start
        setTimeout(() => sendMessage('/start'), 300);
      }
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!workspaceId || !sessionId || sending) return;
    setSending(true);
    setInput('');

    const session = await db.botSessions.get(sessionId);
    if (!session) { setSending(false); return; }

    await processMessage(sessionId, workspaceId, text, session);
    const msgs = await db.botMessages.where('sessionId').equals(sessionId).sortBy('timestamp');
    setMessages(msgs);
    setSending(false);
  }

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-3xl p-3 sm:p-6">
        <div className="mb-4 flex items-center gap-3">
          <img src="/logos/lumo-avatar.svg" alt="Lumo" className="h-12 w-12" />
          <div>
            <h1 className="text-xl font-heading font-bold">Lumo Assistant</h1>
            <p className="text-xs text-text-secondary">Telegram simulator · Local only</p>
          </div>
        </div>

        <div className="rounded-xl border bg-bg-secondary overflow-hidden flex flex-col" style={{ height: '600px' }}>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map(m => (
              <div key={m.id} className={`flex ${m.direction === 'in' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap ${
                  m.direction === 'in'
                    ? 'bg-signal text-white'
                    : 'bg-bg-tertiary text-text-primary'
                }`}>
                  {m.content}
                  {m.metadata?.buttons && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {m.metadata.buttons.map((b: any, i: number) => (
                        <button
                          key={i}
                          onClick={() => sendMessage(b.command)}
                          className="rounded-lg bg-lime text-carbon px-2 py-1 text-xs font-medium hover:bg-lime/90"
                        >
                          {b.text}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Quick commands */}
          <div className="border-t p-2 flex gap-1 overflow-x-auto">
            {LUMO_COMMANDS.slice(0, 6).map(c => (
              <button
                key={c.command}
                onClick={() => sendMessage(c.command)}
                className="rounded-full bg-bg-tertiary px-3 py-1 text-xs whitespace-nowrap hover:bg-border"
              >
                {c.command}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => { e.preventDefault(); if (input.trim()) sendMessage(input.trim()); }}
            className="border-t p-2 flex gap-2"
          >
            <input
              className="flex-1 rounded-lg border bg-bg-primary px-3 py-2 text-sm"
              placeholder="Xabar yozing yoki buyruq..."
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={sending}
            />
            <Button type="submit" size="sm" disabled={sending || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </main>
    </>
  );
}
