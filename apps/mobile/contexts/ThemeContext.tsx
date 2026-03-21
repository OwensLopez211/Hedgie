import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Simple storage helper that works on web
const storage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return localStorage.getItem(key);
      }
      return null;
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(key, value);
      }
    } catch {
      // Ignore errors
    }
  },
};

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  backgroundSecondary: string;
  backgroundTertiary: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  primary: string;
  success: string;
  danger: string;
  warning: string;
  card: string;
  cardElevated: string;
  inputBackground: string;
}

export const lightTheme: ThemeColors = {
  background: '#f0f0f0',
  backgroundSecondary: '#ffffff',
  backgroundTertiary: '#e8e8e8',
  text: '#1a1a1a',
  textSecondary: '#4b5563',
  textMuted: '#9ca3af',
  border: '#e5e7eb',
  primary: '#4ade80',
  success: '#22c55e',
  danger: '#ef4444',
  warning: '#f59e0b',
  card: '#ffffff',
  cardElevated: '#ffffff',
  inputBackground: '#f3f4f6',
};

export const darkTheme: ThemeColors = {
  background: '#0a0a12',
  backgroundSecondary: '#12121c',
  backgroundTertiary: '#1a1a2e',
  text: '#ffffff',
  textSecondary: '#9ca3af',
  textMuted: '#6b7280',
  border: '#1f1f2e',
  primary: '#4ade80',
  success: '#4ade80',
  danger: '#ef4444',
  warning: '#f59e0b',
  card: '#16161f',
  cardElevated: '#1c1c28',
  inputBackground: '#1a1a2e',
};

interface ThemeContextType {
  theme: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@hedgie_theme';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTheme();
  }, []);

  function loadTheme() {
    try {
      const savedTheme = storage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setThemeState(savedTheme);
      }
    } catch (error) {
      console.error('Failed to load theme:', error);
    } finally {
      setIsLoading(false);
    }
  }

  function setTheme(newTheme: ThemeMode) {
    try {
      storage.setItem(THEME_STORAGE_KEY, newTheme);
      setThemeState(newTheme);
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  }

  function toggleTheme() {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  }

  const colors = theme === 'dark' ? darkTheme : lightTheme;
  const isDark = theme === 'dark';

  // Don't render until theme is loaded to prevent flash
  if (isLoading) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ theme, colors, toggleTheme, setTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
