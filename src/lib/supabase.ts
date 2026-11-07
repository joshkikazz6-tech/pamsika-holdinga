import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

/** True when both public env vars are present. The site still renders without them. */
export const isSupabaseConfigured = Boolean(url && key);

/**
 * Browser client. Uses ONLY the public (publishable/anon) key; every table is
 * protected by Row Level Security on the server. PKCE flow keeps auth codes
 * out of the URL fragment.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, key as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null;
