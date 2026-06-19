import Link from "next/link"
import { AuthShell } from "@/components/auth/auth-shell"
import { buttonVariants } from "@/components/ui/button"

export default function SignUpSuccessPage() {
  return (
    <AuthShell title="Check your email" subtitle="We sent you a confirmation link to activate your account.">
      <p className="text-sm leading-relaxed text-muted-foreground">
        Click the link in the email to confirm your account. Once confirmed, you can sign in and start downloading your
        purchases.
      </p>
      <Link href="/auth/login" className={buttonVariants({ className: "mt-6 w-full" })}>
        Back to sign in
      </Link>
    </AuthShell>
  )
}
