import Link from "next/link"
import { Aperture } from "lucide-react"
import { getAuthState } from "@/lib/auth"
import { buttonVariants } from "@/components/ui/button"
import { CartLink } from "@/components/cart-link"
import { UserMenu } from "@/components/user-menu"

export async function SiteHeader() {
  const { user, isAdmin } = await getAuthState()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Aperture className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold tracking-tight">PixelTone</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Browse
          </Link>
          <Link href="/?category=lightroom-preset" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Presets
          </Link>
          <Link href="/?category=reels-template" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Reels
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <CartLink />
              <UserMenu email={user.email ?? ""} isAdmin={isAdmin} />
            </>
          ) : (
            <>
              <Link href="/auth/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                Sign in
              </Link>
              <Link href="/auth/sign-up" className={buttonVariants({ size: "sm" })}>
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
