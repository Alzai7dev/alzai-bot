
import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Fungsi pembantu untuk mengambil variabel lingkungan secara aman
 * dari berbagai kemungkinan sumber (Vite import.meta.env atau process.env).
 */
const getSafeEnv = (key: string): string | undefined => {
  try {
    // Coba ambil dari import.meta.env (standar Vite)
    if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
      return (import.meta as any).env[key];
    }
  } catch (e) {}

  try {
    // Coba ambil dari process.env (fallback jika didefinisikan di vite.config)
    if (typeof process !== 'undefined' && process.env) {
      return (process.env as any)[key];
    }
  } catch (e) {}

  return undefined;
};

// Pastikan nilai tidak menyebabkan error saat diakses meskipun variabel lingkungan belum diset
const supabaseUrl = getSafeEnv('VITE_SUPABASE_URL') || 'https://opktalgptlxpsmmznzic.supabase.co/';
const supabaseAnonKey = getSafeEnv('VITE_SUPABASE_ANON_KEY') || 'sb_publishable_XK3oKmqv_ZJ2eGr98Ovc9A_07g_Ik_X';

// Extend the client type to ensure URL visibility in App.tsx
export const supabase = createClient(supabaseUrl, supabaseAnonKey) as SupabaseClient & { supabaseUrl: string };
