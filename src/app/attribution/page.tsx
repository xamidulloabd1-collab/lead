'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { calculateAttribution, AttributionModel } from '@/lib/engines/attribution';
import { formatCurrency } from '@/lib/utils/format';

export default function AttributionPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [model, setModel] = useState<AttributionModel>('first_touch');
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    db.workspaces.toArray().then(ws => { if (ws.length > 0) setWorkspaceId(ws[0].id); });
  }, []);

  useEffect(() => {
    if (!workspaceId) return;
    calculateAttribution(workspaceId, model).then(setResults);
  }, [workspaceId, model]);

  const models: Array<{ id: AttributionModel; label: string; desc: string }> = [
    { id: 'first_touch', label: 'First touch', desc: 'Birinchi teginish 100% oladi' },
    { id: 'last_touch', label: 'Last touch', desc: 'Oxirgi teginish 100% oladi' },
    { id: 'linear', label: 'Linear', desc: 'Teng bo\'linadi' },
  ];

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-7xl p-3 sm:p-6">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-heading font-bold">Marketing Attribution</h1>
          <p className="text-sm text-text-secondary mt-1">Kampaniya va manba bo'yicha daromad taqsimoti</p>
        </div>

        <div className="mb-6 flex gap-2">
          {models.map(m => (
            <button
              key={m.id}
              onClick={() => setModel(m.id)}
              className={`flex-1 rounded-lg border p-4 text-left transition-colors ${
                model === m.id ? 'border-lime bg-lime/10' : 'hover:bg-bg-tertiary'
              }`}
            >
              <div className="font-heading font-semibold text-sm">{m.label}</div>
              <div className="text-xs text-text-secondary mt-1">{m.desc}</div>
            </button>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Manba bo'yicha daromad ({model})</CardTitle>
          </CardHeader>
          {results.length === 0 ? (
            <div className="text-center py-8 text-text-secondary text-sm">
              Hali daromad yozuvlari yo'q. Revenue yozib qo'shing.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b text-xs uppercase text-text-secondary">
                <tr>
                  <th className="py-2 text-left">Manba</th>
                  <th className="py-2 text-right">Tegishlar</th>
                  <th className="py-2 text-right">Daromad</th>
                </tr>
              </thead>
              <tbody>
                {results.map(r => (
                  <tr key={r.sourceId} className="border-b">
                    <td className="py-2">{r.sourceName}</td>
                    <td className="py-2 text-right font-mono-metric">{r.touchpoints}</td>
                    <td className="py-2 text-right font-mono-metric">{formatCurrency(r.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </main>
    </>
  );
}
