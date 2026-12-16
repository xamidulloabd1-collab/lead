'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppStore } from '@/lib/stores/app-store';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import {
  BarChart3, Users, Filter, FileText, Megaphone, Workflow, Brain,
  Plus, Settings, Sun, Moon, FlaskConical, Bot, Database, ListTodo,
  Menu, X, MoreHorizontal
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

const MOBILE_NAV = [
  { href: '/command', label: 'Overview', icon: BarChart3 },
  { href: '/leads', label: 'Leads', icon: Users },
  { href: '/campaigns', label: 'Campaigns', icon: Megaphone },
  { href: '/tasks', label: 'Tasks', icon: ListTodo },
];

export function CommandBar() {
  const pathname = usePathname();
  const { language, setLanguage } = useAppStore();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => { setMobileOpen(false); setMobileMenu(false); }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b bg-bg-secondary/95 backdrop-blur">
        <div className="flex h-14 items-center gap-2 px-3 sm:px-4">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 -ml-2 text-text-secondary hover:text-text-primary"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/command" className="flex items-center gap-2 shrink-0">
            <img src="/logos/leadbot-logo.svg" alt="LeadBot" className="h-6 sm:h-7" />
          </Link>

          {/* Desktop nav */}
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

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1 shrink-0">
            <Link href="/leads?new=1" className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-lime px-2 sm:px-3 py-1.5 text-xs font-semibold text-carbon hover:bg-lime/90">
              <Plus className="h-3.5 w-3.5" /> <span className="hidden md:inline">Lead</span>
            </Link>
            <Link href="/tasks" className="hidden md:block p-2 text-text-secondary hover:text-text-primary" aria-label="Tasks">
              <ListTodo className="h-4 w-4" />
            </Link>
            <Link href="/backup" className="hidden md:block p-2 text-text-secondary hover:text-text-primary" aria-label="Backup">
              <Database className="h-4 w-4" />
            </Link>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="h-8 rounded-lg border bg-bg-tertiary px-1.5 sm:px-2 text-xs hidden sm:block"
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

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileOpen(false)}>
          <div className="fixed left-0 top-14 bottom-0 w-64 bg-bg-secondary border-r p-3 overflow-y-auto" onClick={e => e.stopPropagation()}>
            <nav className="space-y-1">
              {NAV.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active ? 'bg-lime text-carbon' : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 pt-4 border-t space-y-2">
              <Link href="/tasks" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-secondary hover:bg-bg-tertiary">
                <ListTodo className="h-4 w-4" /> Tasks
              </Link>
              <Link href="/contacts" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-secondary hover:bg-bg-tertiary">
                <Users className="h-4 w-4" /> Contacts
              </Link>
              <Link href="/segments" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-secondary hover:bg-bg-tertiary">
                <Filter className="h-4 w-4" /> Segments
              </Link>
              <Link href="/attribution" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-secondary hover:bg-bg-tertiary">
                <BarChart3 className="h-4 w-4" /> Attribution
              </Link>
              <Link href="/reports" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-secondary hover:bg-bg-tertiary">
                <FileText className="h-4 w-4" /> Reports
              </Link>
              <Link href="/bot-studio" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-secondary hover:bg-bg-tertiary">
                <Bot className="h-4 w-4" /> Bot Studio
              </Link>
              <Link href="/backup" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-secondary hover:bg-bg-tertiary">
                <Database className="h-4 w-4" /> Backup
              </Link>
            </div>

            <div className="mt-6 pt-4 border-t">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="w-full h-10 rounded-lg border bg-bg-tertiary px-3 text-sm"
              >
                <option value="uz">O'zbekcha</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t bg-bg-secondary/95 backdrop-blur flex items-center justify-around h-16">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[10px] font-medium transition-colors ${
                active ? 'text-lime' : 'text-text-secondary'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[10px] font-medium text-text-secondary"
        >
          <MoreHorizontal className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>
    </>
  );
}
