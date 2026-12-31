/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'light' | 'dark';
type Language = 'english' | 'hindi';
type HindiKeyboardLayout = 'remington-gail' | 'remington-cbi' | 'inscript' | 'indic-input' | 'phonetic';
type FontType = 'unicode' | 'krutidev-010' | 'krutidev-016' | 'devlys';

interface TypingResult {
  id: string;
  date: string;
  language: Language;
  wpm: number;
  accuracy: number;
  duration: number;
  errors: number;
  examType?: string;
  examPassed?: boolean;
  correctChars: number;
  totalChars: number;
  consistency: number;
}

interface UserProgress {
  totalTests: number;
  totalMinutes: number;
  averageWpm: number;
  averageAccuracy: number;
  bestWpm: number;
  streak: number;
  lastPractice: string | null;
  results: TypingResult[];
  weeklyData: { date: string; wpm: number; accuracy: number; tests?: number }[];
}

interface AppContextType {
  theme: Theme;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  hindiKeyboardLayout: HindiKeyboardLayout;
  setHindiKeyboardLayout: (layout: HindiKeyboardLayout) => void;
  fontType: FontType;
  setFontType: (font: FontType) => void;
  progress: UserProgress;
  addResult: (result: Omit<TypingResult, 'id' | 'date'>) => void;
  resetProgress: () => void;
}

const defaultProgress: UserProgress = {
  totalTests: 0,
  totalMinutes: 0,
  averageWpm: 0,
  averageAccuracy: 0,
  bestWpm: 0,
  streak: 0,
  lastPractice: null,
  results: [],
  weeklyData: []
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('typeguru-theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('typeguru-language') as Language) || 'english';
    }
    return 'english';
  });

  const [hindiKeyboardLayout, setHindiKeyboardLayout] = useState<HindiKeyboardLayout>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('typeguru-hindi-layout') as HindiKeyboardLayout) || 'remington-gail';
    }
    return 'remington-gail';
  });

  const [fontType, setFontType] = useState<FontType>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('typeguru-font') as FontType) || 'unicode';
    }
    return 'unicode';
  });

  const [progress, setProgress] = useState<UserProgress>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('typeguru-progress');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return defaultProgress;
        }
      }
    }
    return defaultProgress;
  });

  // Persist settings
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('typeguru-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('typeguru-language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('typeguru-hindi-layout', hindiKeyboardLayout);
  }, [hindiKeyboardLayout]);

  useEffect(() => {
    localStorage.setItem('typeguru-font', fontType);
  }, [fontType]);

  useEffect(() => {
    localStorage.setItem('typeguru-progress', JSON.stringify(progress));
  }, [progress]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const addResult = (result: Omit<TypingResult, 'id' | 'date'>) => {
    const now = new Date();
    const today = toDateKey(now);
    const newResult: TypingResult = {
      ...result,
      id: globalThis.crypto?.randomUUID?.() ?? String(now.getTime()),
      date: now.toISOString()
    };

    setProgress(prev => {
      const newResults = [newResult, ...prev.results].slice(0, 100);
      const nextCount = prev.totalTests + 1;
      const existingDay = prev.weeklyData.find(day => day.date === today);
      const dayTests = (existingDay?.tests ?? 1) + (existingDay ? 1 : 0);
      const newDay = {
        date: today,
        wpm: existingDay
          ? Math.round((existingDay.wpm * (dayTests - 1) + result.wpm) / dayTests)
          : result.wpm,
        accuracy: existingDay
          ? Math.round((existingDay.accuracy * (dayTests - 1) + result.accuracy) / dayTests)
          : result.accuracy,
        tests: dayTests
      };
      const weeklyData = [
        ...prev.weeklyData.filter(day => day.date !== today),
        newDay
      ].sort((a, b) => a.date.localeCompare(b.date)).slice(-30);

      return {
        totalTests: nextCount,
        totalMinutes: Math.round((prev.totalMinutes + result.duration) * 100) / 100,
        averageWpm: Math.round((prev.averageWpm * prev.totalTests + result.wpm) / nextCount),
        averageAccuracy: Math.round((prev.averageAccuracy * prev.totalTests + result.accuracy) / nextCount),
        bestWpm: Math.max(prev.bestWpm, result.wpm),
        streak: calculateStreak(prev.lastPractice, prev.streak, today),
        lastPractice: today,
        results: newResults,
        weeklyData
      };
    });
  };

  const resetProgress = () => setProgress(defaultProgress);

  return (
    <AppContext.Provider value={{
      theme,
      toggleTheme,
      language,
      setLanguage,
      hindiKeyboardLayout,
      setHindiKeyboardLayout,
      fontType,
      setFontType,
      progress,
      addResult,
      resetProgress
    }}>
      {children}
    </AppContext.Provider>
  );
}

function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function calculateStreak(lastPractice: string | null, previousStreak: number, today: string): number {
  if (!lastPractice) return 1;
  // Older versions stored a full ISO timestamp; normalize both formats.
  const lastDate = lastPractice.includes('T') ? toDateKey(new Date(lastPractice)) : lastPractice;
  const yesterdayDate = new Date(`${today}T12:00:00`);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toDateKey(yesterdayDate);
  if (lastDate === today) return Math.max(1, previousStreak);
  if (lastDate === yesterday) return Math.max(1, previousStreak) + 1;
  return 1;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

export type { Language, HindiKeyboardLayout, FontType, TypingResult, UserProgress };