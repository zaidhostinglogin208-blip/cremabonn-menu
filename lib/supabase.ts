import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase is wired up but intentionally unused by the public menu.
 *
 * When admin features arrive (product CRUD, price updates, outlet menus),
 * give the admin surface its own route and a server-only client with the
 * service role key. This browser-safe client is here so the data layer can
 * be moved from static JSON to Supabase without restructuring the app.
 */
let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  if (!browserClient) browserClient = createClient(url, anonKey);
  return browserClient;
}

export const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);
