'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/db/repositories';
import { seedDefaultScoringRules } from '@/lib/engines/scoring-engine';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAppStore } from '@/lib/stores/app-store';
import { toast } from 'sonner';

export default function OnboardingPage() {
  const router = useRouter();
  const { language, setLanguage, theme, setTheme, setActiveWorkspace, setOnboardingDone } = useAppStore();
  const [step, setStep] = useState(1);
  const [businessName, setBusinessName] = useState('');

  async function finish() {
    if (!businessName.trim()) {
      toast.error('Biznes nomi kerak');
      return;
    }

    const wsId = generateId('ws');
    const now = Date.now();

    await db.workspaces.add({
      id: wsId,
      name: businessName,
      currency: 'UZS',
      timezone: 'Asia/Tashkent',
      createdAt: now,
      archived: false,
    });

    // Default source'lar
    const defaultSources = [
      { name: 'Instagram', icon: 'instagram', color: '#E1306C' },
      { name: 'Telegram', icon: 'telegram', color: '#0088CC' },
      { name: 'Facebook', icon: 'facebook', color: '#1877F2' },
      { name: 'Google Search', icon: 'google', color: '#4285F4' },
      { name: 'Website', icon: 'globe', color: '#6B7280' },
      { name: 'QR code', icon: 'qr', color: '#101114' },
      { name: 'Referral', icon: 'users', color: '#C5F82A' },
      { name: 'Direct', icon: 'arrow', color: '#27292F' },
    ];
    for (const s of defaultSources) {
      await db.sources.add({
        id: generateId('src'),
        workspaceId: wsId,
        name: s.name,
        icon: s.icon,
        color: s.color,
        archived: false,
      });
    }

    // Default scoring rules
    await seedDefaultScoringRules(wsId);

    // Default pipeline
    await db.pipelines.add({
      id: generateId('pipe'),
      workspaceId: wsId,
      name: 'Asosiy pipeline',
      stages: [
        { id: generateId('stg'), name: 'Yangi', color: '#2563EB', order: 0, isTerminal: false, stageType: 'open' },
        { id: generateId('stg'), name: 'Bog\'landi', color: '#FF7849', order: 1, isTerminal: false, stageType: 'open' },
        { id: generateId('stg'), name: 'Malakali', color: '#C5F82A', order: 2, isTerminal: false, stageType: 'open' },
        { id: generateId('stg'), name: 'Taklif', color: '#C5F82A', order: 3, isTerminal: false, stageType: 'open' },
        { id: generateId('stg'), name: 'Yopildi', color: '#10B981', order: 4, isTerminal: true, stageType: 'won' },
      ],
      isDefault: true,
      createdAt: now,
    });

    setActiveWorkspace(wsId);
    setOnboardingDone(true);
    toast.success('LeadBot tayyor!');
    router.push('/command');
  }

  return (
    <main className="min-h-screen bg-bg-primary flex items-center justify-center p-6">
      <Card className="w-full max-w-lg">
        <div className="mb-6">
          <img src="/logos/leadbot-logo.svg" alt="LeadBot" className="h-8 mb-4" />
          <h1 className="text-xl sm:text-2xl font-heading font-bold">LeadBot'ga xush kelibsiz</h1>
          <p className="text-sm text-text-secondary mt-1">Bir necha qadamda sozlash</p>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Til</label>
              <div className="grid grid-cols-3 gap-2">
                {(['uz', 'ru', 'en'] as const).map(l => (
                  <button
                    key={l}
                    onClick={() => setLanguage(l)}
                    className={`p-3 rounded-lg border text-sm font-medium ${language === l ? 'bg-lime text-carbon border-lime' : 'hover:bg-bg-tertiary'}`}
                  >
                    {l === 'uz' ? "O'zbekcha" : l === 'ru' ? 'Русский' : 'English'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Mavzu</label>
              <div className="grid grid-cols-3 gap-2">
                {(['light', 'dark', 'system'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`p-3 rounded-lg border text-sm font-medium ${theme === t ? 'bg-lime text-carbon border-lime' : 'hover:bg-bg-tertiary'}`}
                  >
                    {t === 'light' ? 'Yorug\'' : t === 'dark' ? 'Qorong\'u' : 'Tizim'}
                  </button>
                ))}
              </div>
            </div>
            <Button className="w-full" onClick={() => setStep(2)}>Davom etish</Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Biznes nomi *</label>
              <Input
                placeholder="Masalan: Nova Growth Studio"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Orqaga</Button>
              <Button className="flex-1" onClick={finish}>Boshlash</Button>
            </div>
          </div>
        )}
      </Card>
    </main>
  );
}
