import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const supabaseUrl = 'https://hqpecgvytamdvwofyvmp.supabase.co';
const supabaseAnonKey = 'sb_publishable_hoXmuFfUF7sToht_YbUGBg_kPpzvzR2';

// Lazy load SecureStore only on native platforms
let SecureStore: typeof import('expo-secure-store') | null = null;
if (Platform.OS !== 'web') {
  SecureStore = require('expo-secure-store');
}

// Custom storage adapter for Supabase Auth
const ExpoSecureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          return localStorage.getItem(key);
        }
        return null;
      }
      return await SecureStore?.getItemAsync(key) ?? null;
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem(key, value);
        }
        return;
      }
      await SecureStore?.setItemAsync(key, value);
    } catch {
      // Ignore storage errors during SSR
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.removeItem(key);
        }
        return;
      }
      await SecureStore?.deleteItemAsync(key);
    } catch {
      // Ignore storage errors during SSR
    }
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    // Disable lock for web to avoid timeout issues
    ...(Platform.OS === 'web' && {
      lock: async (name: string, acquireTimeout: number, fn: () => Promise<any>) => {
        // Simple no-op lock for web - just execute the function
        return await fn();
      },
    }),
  },
});
