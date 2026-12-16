'use client';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/db/repositories';
import { CommandBar } from '@/components/layout/command-bar';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/lib/stores/app-store';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { language, setLanguage, theme, setTheme } = useAppStore();
  const [workspace, setWorkspace] = useState<any>(null);
  const [businessName, setBusinessName] = useState('');

  useEffect(() => {
    db.workspaces.toArray().then(ws => {
      if (ws.length > 0) {
        setWorkspace(ws[0]);
        setBusinessName(ws[0].name);
      }
    });
  }, []);

  async function saveBusiness() {
    if (!workspace || !businessName.trim()) return;
    await db.workspaces.update(workspace.id, { name: businessName });
    toast.success('Saqlandi');
  }

  async function loadDemoData() {
    if (!workspace) return;
    if (!confirm('Demo ma\'lumotlar yuklanadi (150 lead, 100 kontakt, 8 kampaniya). Davom etasizmi?')) return;

    const wsId = workspace.id;
    const sources = await db.sources.where('workspaceId').equals(wsId).toArray();
    const pipelines = await db.pipelines.where('workspaceId').equals(wsId).toArray();
    const pipeline = pipelines[0];

    // 100 contacts
    const firstNames = ['Alisher', 'Dilnoza', 'Bobur', 'Zulfiya', 'Sherzod', 'Madina', 'Jasur', 'Nigora', 'Otabek', 'Kamola'];
    const lastNames = ['Karimov', 'Ismoilova', 'Toshmatov', 'Yusupova', 'Rahimov', 'Saidova', 'Alimov', 'Nazarova', 'Umarov', 'Xolmatova'];
    const contacts: any[] = [];
    for (let i = 0; i < 100; i++) {
      const fn = firstNames[i % firstNames.length];
      const ln = lastNames[Math.floor(i / 10) % lastNames.length];
      contacts.push({
        id: generateId('ctc'),
        workspaceId: wsId,
        name: `${fn} ${ln}`,
        email: `demo${i}@example.uz`,
        phone: `+99890${String(1000000 + i).slice(0, 7)}`,
        company: i % 3 === 0 ? 'Nova Corp' : i % 3 === 1 ? 'Tech Solutions' : undefined,
        createdAt: Date.now() - i * 3600000 * 24,
        updatedAt: Date.now() - i * 3600000 * 24,
        archived: false,
        isSample: true,
      });
    }
    await db.contacts.bulkAdd(contacts);

    // 150 leads
    const stages = pipeline?.stages || [];
    const leads: any[] = [];
    for (let i = 0; i < 150; i++) {
      const contact = contacts[i % contacts.length];
      const source = sources[i % sources.length];
      const stage = stages[i % stages.length];
      const status = stage.stageType === 'won' ? 'won' : stage.stageType === 'lost' ? 'lost' : 'active';
      const value = [500000, 1000000, 2000000, 5000000][i % 4];
      leads.push({
        id: generateId('lead'),
        workspaceId: wsId,
        contactId: contact.id,
        displayName: contact.name,
        email: contact.email,
        phone: contact.phone,
        company: contact.company,
        sourceId: source?.id,
        pipelineId: pipeline?.id,
        stageId: stage?.id,
        status,
        tags: i % 3 === 0 ? ['hot'] : i % 3 === 1 ? ['warm'] : [],
        score: Math.floor(Math.random() * 100),
        estimatedValue: value,
        currency: 'UZS',
        consentMarketing: i % 2 === 0,
        consentContact: true,
        createdAt: Date.now() - i * 3600000 * 8,
        updatedAt: Date.now() - i * 3600000 * 8,
        isSample: true,
      });
    }
    await db.leads.bulkAdd(leads);

    // 8 campaigns
    const channels = ['Instagram', 'Telegram', 'Facebook', 'Google'];
    const campaigns: any[] = [];
    for (let i = 0; i < 8; i++) {
      campaigns.push({
        id: generateId('cmp'),
        workspaceId: wsId,
        name: `Demo kampaniya ${i + 1}`,
        channel: channels[i % channels.length],
        plannedBudget: [5000000, 10000000, 15000000][i % 3],
        currency: 'UZS',
        status: i < 3 ? 'active' : i < 5 ? 'completed' : 'draft',
        createdAt: Date.now() - i * 3600000 * 24 * 5,
        isSample: true,
      });
    }
    await db.campaigns.bulkAdd(campaigns);

    // Campaign expenses
    const expenses: any[] = [];
    campaigns.forEach(c => {
      for (let j = 0; j < 3; j++) {
        expenses.push({
          id: generateId('exp'),
          campaignId: c.id,
          category: ['ads', 'creative', 'tools'][j],
          amount: Math.floor(Math.random() * 2000000) + 500000,
          currency: 'UZS',
          date: Date.now() - j * 3600000 * 24 * 3,
        });
      }
    });
    await db.campaignExpenses.bulkAdd(expenses);

    // Touchpoints (200)
    const touchpoints: any[] = [];
    leads.slice(0, 100).forEach((lead, i) => {
      for (let j = 0; j < 2; j++) {
        touchpoints.push({
          id: generateId('tch'),
          workspaceId: wsId,
          leadId: lead.id,
          contactId: lead.contactId,
          journeyId: generateId('jny'),
          sourceId: sources[(i + j) % sources.length]?.id,
          timestamp: lead.createdAt + j * 600000,
          origin: 'demo',
          isSimulated: true,
        });
      }
    });
    await db.touchpoints.bulkAdd(touchpoints);

    // Revenue records (won leads)
    const wonLeads = leads.filter(l => l.status === 'won');
    const revenues: any[] = [];
    wonLeads.forEach((l, i) => {
      revenues.push({
        id: generateId('rev'),
        workspaceId: wsId,
        leadId: l.id,
        amount: l.estimatedValue,
        currency: 'UZS',
        type: 'received',
        transactionDate: l.createdAt + 86400000,
      });
    });
    await db.revenueRecords.bulkAdd(revenues);

    // Conversion events
    const convs: any[] = [];
    wonLeads.forEach(l => {
      convs.push({
        id: generateId('cnv'),
        workspaceId: wsId,
        leadId: l.id,
        type: 'opportunity_won',
        value: l.estimatedValue,
        currency: 'UZS',
        timestamp: l.createdAt + 86400000,
      });
    });
    await db.conversionEvents.bulkAdd(convs);

    toast.success('Demo ma\'lumotlar yuklandi: 100 kontakt, 150 lead, 8 kampaniya');
  }

  async function clearDemoData() {
    if (!confirm('Barcha sample ma\'lumotlarni o\'chirasizmi?')) return;
    const ws = workspace;
    if (!ws) return;

    await db.contacts.where('workspaceId').equals(ws.id).filter(c => c.isSample).delete();
    await db.leads.where('workspaceId').equals(ws.id).filter(l => l.isSample).delete();
    await db.campaigns.where('workspaceId').equals(ws.id).filter(c => c.isSample).delete();
    await db.revenueRecords.where('workspaceId').equals(ws.id).delete();
    await db.conversionEvents.where('workspaceId').equals(ws.id).delete();
    toast.success('Tozalandi');
  }

  return (
    <>
      <CommandBar />
      <main className="mx-auto max-w-4xl p-3 sm:p-6 space-y-6">
        <h1 className="text-xl sm:text-2xl font-heading font-bold">Sozlamalar</h1>

        <Card>
          <CardHeader><CardTitle>Biznes profili</CardTitle></CardHeader>
          <div className="space-y-3">
            <input
              className="w-full rounded-lg border bg-bg-secondary px-3 py-2 text-sm"
              value={businessName}
              onChange={e => setBusinessName(e.target.value)}
              placeholder="Biznes nomi"
            />
            <Button onClick={saveBusiness}>Saqlash</Button>
          </div>
        </Card>

        <Card>
          <CardHeader><CardTitle>Til va mavzu</CardTitle></CardHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium mb-2 block">Til</label>
              <div className="flex gap-2">
                {(['uz', 'ru', 'en'] as const).map(l => (
                  <button
                    key={l}
                    onClick={() => setLanguage(l)}
                    className={`px-4 py-2 rounded-lg border text-sm ${language === l ? 'bg-lime text-carbon border-lime' : 'hover:bg-bg-tertiary'}`}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Mavzu</label>
              <div className="flex gap-2">
                {(['light', 'dark', 'system'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`px-4 py-2 rounded-lg border text-sm ${theme === t ? 'bg-lime text-carbon border-lime' : 'hover:bg-bg-tertiary'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader><CardTitle>Demo ma'lumotlar</CardTitle></CardHeader>
          <p className="text-sm text-text-secondary mb-4">
            Nova Growth Studio — 100 kontakt, 150 lead, 8 kampaniya, 200 touchpoint, 40 conversion.
            Barcha yozuvlar sample sifatida belgilanadi.
          </p>
          <div className="flex gap-2">
            <Button onClick={loadDemoData}>Demo yuklash</Button>
            <Button variant="outline" onClick={clearDemoData}>Demo tozalash</Button>
          </div>
        </Card>

        <Card>
          <CardHeader><CardTitle>Ma'lumotlar haqida</CardTitle></CardHeader>
          <div className="text-sm text-text-secondary space-y-1">
            <p>✓ Barcha ma'lumotlar brauzeringizning IndexedDB bazasida saqlanadi</p>
            <p>✓ Hech qanday backend talab qilinmaydi</p>
            <p>✓ Hech qanday ma'lumot serverga yuborilmaydi</p>
            <p>✓ Eksport: JSON backup orqali</p>
          </div>
        </Card>
      </main>
    </>
  );
}
