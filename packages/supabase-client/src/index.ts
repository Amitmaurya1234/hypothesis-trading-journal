import { createClient } from '@supabase/supabase-js';
import type { Database } from '@hypothesis/database-types';

export function createSupabaseBrowserClient(supabaseUrl: string, supabaseKey: string) {
  return createClient<Database>(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
}
