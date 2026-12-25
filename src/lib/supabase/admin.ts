import { createClient } from "@supabase/supabase-js";

/** Server-side Supabase client using the service role key, which bypasses RLS.
 *  Must never reach the browser: every caller has to be an API route that
 *  checks the next-auth session first. */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url) throw new Error("Supabase nicht konfiguriert – NEXT_PUBLIC_SUPABASE_URL fehlt");
  if (!key) throw new Error("Supabase nicht konfiguriert – SUPABASE_SERVICE_ROLE_KEY fehlt");
  return createClient(url, key, { auth: { persistSession: false } });
}
