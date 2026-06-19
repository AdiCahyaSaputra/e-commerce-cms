/**
 * Admin allowlist.
 *
 * Any user whose email is in this list (case-insensitive) gets access to the
 * CMS dashboard at /admin and can create, edit, and delete products.
 *
 * To add yourself as an admin, either:
 *   1. Add your email to the ADMIN_EMAILS array below, OR
 *   2. Set the ADMIN_EMAILS environment variable to a comma-separated list,
 *      e.g. ADMIN_EMAILS="me@example.com, partner@example.com"
 */
const ADMIN_EMAILS: string[] = [
  // "you@example.com",
]

function allowlist(): string[] {
  const fromEnv = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)

  return [...ADMIN_EMAILS.map((e) => e.toLowerCase()), ...fromEnv]
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return allowlist().includes(email.toLowerCase())
}
