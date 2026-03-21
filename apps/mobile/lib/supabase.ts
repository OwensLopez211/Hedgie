import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hqpecgvytamdvwofyvmp.supabase.co';
const supabaseAnonKey = 'sb_publishable_hoXmuFfUF7sToht_YbUGBg_kPpzvzR2';

// Simple storage adapter using localStorage (works on all platforms)
const StorageAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return localStorage.getItem(key);
      }
      return null;
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(key, value);
      }
    } catch {
      // Ignore storage errors during SSR
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage errors during SSR
    }
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: StorageAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
