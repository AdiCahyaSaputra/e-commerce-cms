import Link from "next/link"
import { AuthShell } from "@/components/auth/auth-shell"
import { buttonVariants } from "@/components/ui/button"

export default function AuthErrorPage() {
  return (
    <AuthShell title="Something went wrong" subtitle="We couldn't complete that request.">
      <p className="text-sm leading-relaxed text-muted-foreground">
        The authentication link may have expired or already been used. Please try signing in again.
      </p>
      <Link href="/auth/login" className={buttonVariants({ className: "mt-6 w-full" })}>
        Back to sign in
      </Link>
    </AuthShell>
  )
}
