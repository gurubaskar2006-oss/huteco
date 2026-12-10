import { createServerSupabaseClient } from "./server";
import { createServiceRoleClient } from "./admin";

export async function requireAdminUser() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { user: null, serviceClient: null, configured: false };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, serviceClient: null, configured: true };
  }

  return {
    user,
    serviceClient: createServiceRoleClient(),
    configured: true,
  };
}
