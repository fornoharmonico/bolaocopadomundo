import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseConfig } from './types';

let cachedClient: SupabaseClient | null = null;
let lastUrl = '';
let lastKey = '';

export function getSupabaseClient(config: SupabaseConfig): SupabaseClient | null {
  if (!config.url || !config.anonKey) {
    return null;
  }

  // Se as configurações mudaram ou o cliente não foi criado ainda
  if (!cachedClient || lastUrl !== config.url || lastKey !== config.anonKey) {
    try {
      cachedClient = createClient(config.url, config.anonKey, {
        auth: {
          persistSession: false // Desabilita sessão para evitar problemas do iframe
        }
      });
      lastUrl = config.url;
      lastKey = config.anonKey;
    } catch (error) {
      console.error('Erro ao inicializar o Supabase:', error);
      return null;
    }
  }

  return cachedClient;
}

// Chaves padrão para quem clonar ou rodar localmente (facilmente editáveis)
export const DEFAULT_SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://ixhhecxbkslniewgjxhu.supabase.co';
export const DEFAULT_SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'sb_publishable_ePeWYiHdq3q2orR61MMUSA_k0huF-Cc';
