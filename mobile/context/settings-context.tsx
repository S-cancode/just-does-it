import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ViewMode, ListFilter, AppSettings } from '@/types/settings';
import { DEFAULT_SETTINGS } from '@/types/settings';
import { loadSettings, saveSettings } from '@/utils/storage';

interface SettingsContextValue {
  viewMode: ViewMode;
  listFilter: ListFilter;
  setViewMode: (mode: ViewMode) => void;
  setListFilter: (filter: ListFilter) => void;
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSettings().then(loaded => {
      setSettings(loaded);
      setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!isLoading) {
      saveSettings(settings);
    }
  }, [settings, isLoading]);

  const setViewMode = useCallback((mode: ViewMode) => {
    setSettings(prev => ({ ...prev, viewMode: mode }));
  }, []);

  const setListFilter = useCallback((filter: ListFilter) => {
    setSettings(prev => ({ ...prev, listFilter: filter }));
  }, []);

  const value: SettingsContextValue = {
    viewMode: settings.viewMode,
    listFilter: settings.listFilter,
    setViewMode,
    setListFilter,
    isLoading,
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
