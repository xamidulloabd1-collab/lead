'use client';
import Link from 'next/link';
import { ArrowRight, Users, Filter, Workflow, Bot, BarChart3, Lock } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-bg-primary">
      <nav className="border-b bg-bg-secondary/50 backdrop-blur sticky top-0 z-50">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <img src="/logos/leadbot-logo.svg" alt="LeadBot" className="h-7 sm:h-8" />
          <div className="flex gap-2">
            <Link href="/onboarding" className="rounded-lg px-3 sm:px-4 py-2 text-sm font-medium hover:bg-bg-tertiary">Boshlash</Link>
            <Link href="/command" className="rounded-lg bg-lime px-3 sm:px-4 py-2 text-sm font-semibold text-carbon hover:bg-lime/90">Command</Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-20">
        <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border bg-bg-secondary px-3 py-1 text-xs font-medium mb-4 sm:mb-6">
              <span className="h-2 w-2 rounded-full bg-lime animate-pulse" />
              Marketing Conversion Command Center
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold tracking-tight leading-tight">
              Qiziqishni <span className="text-lime">haqiqiy imkoniyatga</span> aylantiring.
            </h1>
            <p className="mt-4 sm:mt-6 text-base sm:text-lg text-text-secondary max-w-xl">
              Har bir qiziqish — yangi mijoz. Har bir mijoz — yangi imkoniyat.
            </p>
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3">
              <Link href="/onboarding" className="inline-flex items-center justify-center gap-2 rounded-lg bg-lime px-6 py-3 text-base font-semibold text-carbon hover:bg-lime/90">
                Boshlash <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/command" className="inline-flex items-center justify-center gap-2 rounded-lg border px-6 py-3 text-base font-medium hover:bg-bg-tertiary">
                Demo ko'rish
              </Link>
            </div>
            <p className="mt-4 text-xs text-text-secondary">✦ 100% local · Backend yo'q · Barcha ma'lumotlar brauzeringizda</p>
          </div>

          <div className="rounded-2xl border bg-bg-secondary p-4 sm:p-6 shadow-xl">
            <div className="text-xs font-mono text-text-secondary mb-4">LIVE FUNNEL</div>
            <div className="space-y-3">
              {[
                { label: 'Tashrifchilar', value: 1000, width: '100%', color: 'bg-signal' },
                { label: "Lead'lar", value: 200, width: '60%', color: 'bg-lime' },
                { label: 'Malakali', value: 80, width: '35%', color: 'bg-action' },
                { label: 'Imkoniyatlar', value: 40, width: '20%', color: 'bg-lime' },
                { label: 'Konversiya', value: 20, width: '10%', color: 'bg-lime' },
              ].map((row, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs sm:text-sm mb-1">
                    <span className="font-medium">{row.label}</span>
                    <span className="font-mono text-text-secondary">{row.value}</span>
                  </div>
                  <div className="h-6 sm:h-8 rounded-lg bg-bg-tertiary overflow-hidden">
                    <div className={`h-full ${row.color} rounded-lg transition-all`} style={{ width: row.width }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t text-xs text-text-secondary">Namuna ma'lumotlar</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-20 border-t">
        <h2 className="text-2xl sm:text-3xl font-heading font-bold mb-8 sm:mb-12 text-center">To'liq marketing konversiya platformasi</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[
            { icon: Users, title: 'Lead boshqaruvi', desc: "To'liq CRUD, filtrlar, segmentatsiya, baholash." },
            { icon: Filter, title: 'Vizual voronkalar', desc: "18 turdagi node'lar bilan node-based funnel builder." },
            { icon: Workflow, title: 'Avtomatlashtirish', desc: 'Trigger → Condition → Action workflow engine.' },
            { icon: Bot, title: 'Telegram simulator', desc: 'Lumo bot — real Telegram interfeys simulyatsiyasi.' },
            { icon: BarChart3, title: 'Konversiya analitikasi', desc: 'Attribution, cohort, velocity analytics.' },
            { icon: Lock, title: 'Local-first', desc: 'IndexedDB, hech qanday backend talab qilinmaydi.' },
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="rounded-xl border bg-bg-secondary p-4 sm:p-6">
                <div className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-lime text-carbon mb-3 sm:mb-4">
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h3 className="font-heading font-semibold mb-2 text-sm sm:text-base">{f.title}</h3>
                <p className="text-xs sm:text-sm text-text-secondary">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t py-6 sm:py-8 text-center text-xs sm:text-sm text-text-secondary px-4">
        LeadBot · Marketing Conversion Command Center · Local-first SaaS
      </footer>
    </main>
  );
}
