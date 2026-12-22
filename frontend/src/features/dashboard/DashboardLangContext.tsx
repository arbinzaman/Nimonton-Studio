'use client';

import * as React from 'react';

export type DashboardLang = 'bn' | 'en';

interface DashboardLangContextValue {
  lang: DashboardLang;
  isBn: boolean;
  setLang: (lang: DashboardLang) => void;
  t: (bn: string, en: string) => string;
}

const STORAGE_KEY = 'nimonton_dashboard_lang';

const DashboardLangContext = React.createContext<DashboardLangContextValue>({
  lang: 'bn',
  isBn: true,
  setLang: () => {},
  t: (bn) => bn,
});

export function DashboardLangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = React.useState<DashboardLang>('bn');

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'bn') {
        setLangState(saved);
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, []);

  const setLang = React.useCallback((next: DashboardLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const value = React.useMemo<DashboardLangContextValue>(
    () => ({
      lang,
      isBn: lang === 'bn',
      setLang,
      t: (bn: string, en: string) => (lang === 'bn' ? bn : en),
    }),
    [lang, setLang]
  );

  return (
    <DashboardLangContext.Provider value={value}>
      {children}
    </DashboardLangContext.Provider>
  );
}

export function useDashboardLang() {
  return React.useContext(DashboardLangContext);
}
