'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppStore } from '@/lib/stores/app-store';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import {
  BarChart3, Users, Filter, FileText, Megaphone, Workflow, Brain,
  Plus, Search, Settings, Sun, Moon, FlaskConical, Bot, Database, ListTodo
} from 'lucide-react';

const NAV = [
  { href: '/command', label: 'Command', icon: BarChart3 },
  { href: '/leads', label: 'Leads', icon: Users },
  { href: '/pipeline', label: 'Pipeline', icon: Filter },
  { href: '/funnels', label: 'Funnels', icon: FileText },
  { href: '/capture', label: 'Capture', icon: FileText },
  { href: '/campaigns', label: 'Campaigns', icon: Megaphone },
  { href: '/automations', label: 'Automations', icon: Workflow },
  { href: '/bot-simulator', label: 'Lumo', icon: Bot },
  { href: '/experiments', label: 'A/B', icon: FlaskConical },
  { href: '/insights', label: 'Insights', icon: Brain },
];

export function CommandBar() {
  const pathname = usePathname();
  const { language, setLanguage } = useAppStore();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-50 border-b bg-bg-secondary/95 backdrop-blur">
      <div className="flex h-14 items-center gap-2 px-4">
        <Link href="/command" className="flex items-center gap-2 mr-2 shrink-0">
          <img src="/logos/leadbot-logo.svg" alt="LeadBot" className="h-7" />
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5 flex-1 overflow-x-auto">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active ? 'bg-lime text-carbon' : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1 shrink-0">
          <Link href="/leads?new=1" className="inline-flex items-center gap-1 rounded-lg bg-lime px-3 py-1.5 text-xs font-semibold text-carbon hover:bg-lime/90">
            <Plus className="h-3.5 w-3.5" /> Lead
          </Link>
          <Link href="/tasks" className="p-2 text-text-secondary hover:text-text-primary" aria-label="Tasks">
            <ListTodo className="h-4 w-4" />
          </Link>
          <Link href="/backup" className="p-2 text-text-secondary hover:text-text-primary" aria-label="Backup">
            <Database className="h-4 w-4" />
          </Link>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="h-8 rounded-lg border bg-bg-tertiary px-2 text-xs"
            aria-label="Language"
          >
            <option value="uz">UZ</option>
            <option value="ru">RU</option>
            <option value="en">EN</option>
          </select>
          {mounted && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 text-text-secondary hover:text-text-primary"
              aria-label="Theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          )}
          <Link href="/settings" className="p-2 text-text-secondary hover:text-text-primary" aria-label="Settings">
            <Settings className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
