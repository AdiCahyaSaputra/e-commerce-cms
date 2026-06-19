import { createClient as createSupabaseClient } from "@supabase/supabase-js"

/**
 * Service-role client for trusted server-side writes (admin product CRUD).
 * This bypasses RLS, so it MUST only be used in code paths that have already
 * verified the caller is an admin. Never import this in client components.
 */
export function createAdminClient() {
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
