'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  language: 'uz' | 'ru' | 'en';
  theme: 'light' | 'dark' | 'system';
  activeWorkspaceId: string | null;
  activeProfileId: string | null;
  onboardingDone: boolean;
  setLanguage: (lang: 'uz' | 'ru' | 'en') => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setActiveWorkspace: (id: string | null) => void;
  setOnboardingDone: (done: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: 'uz',
      theme: 'system',
      activeWorkspaceId: null,
      activeProfileId: null,
      onboardingDone: false,
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setActiveWorkspace: (activeWorkspaceId) => set({ activeWorkspaceId }),
      setOnboardingDone: (onboardingDone) => set({ onboardingDone }),
    }),
    { name: 'leadbot-app' }
  )
);
