import { createClient } from "@/lib/supabase/server"
import { isAdminEmail } from "@/lib/admin"

export async function getCurrentUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

export async function getAuthState() {
  const user = await getCurrentUser()
  return {
    user,
    isAdmin: isAdminEmail(user?.email),
  }
}
