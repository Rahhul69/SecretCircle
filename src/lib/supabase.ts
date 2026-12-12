import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (typeof window !== 'undefined') {
    throw new Error('getSupabaseAdmin() must only be called on the server.');
  }

  if (cachedClient) {
    return cachedClient;
  }

  const rawUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!rawUrl || !serviceRoleKey) {
    throw new Error(
      'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.'
    );
  }

  // Normalize to origin in case user copied Data API URL ending in /rest/v1/
  let supabaseUrl = rawUrl.trim();
  try {
    supabaseUrl = new URL(supabaseUrl).origin;
  } catch {
    // Keep rawUrl if URL constructor rejects it so createClient surfaces a clear error
  }

  cachedClient = createClient(supabaseUrl, serviceRoleKey.trim(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedClient;
}
