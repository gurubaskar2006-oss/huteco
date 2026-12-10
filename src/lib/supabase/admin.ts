import { createClient } from "@supabase/supabase-js";
import { isSupabaseServerConfigured } from "./config";

/**
 * Server-only Supabase client using the Service Role key.
 * NEVER import this module in any client component.
 */
export function createServiceRoleClient() {
  if (!isSupabaseServerConfigured()) {
    return null;
  }

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
