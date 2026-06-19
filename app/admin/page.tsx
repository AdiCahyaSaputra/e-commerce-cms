import { redirect } from "next/navigation"
import Link from "next/link"
import { Aperture, Boxes, DollarSign, LayoutGrid } from "lucide-react"
import { getAuthState } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { AdminProducts } from "@/components/admin/admin-products"
import { UserMenu } from "@/components/user-menu"
import { type Product, formatPrice } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const { user, isAdmin } = await getAuthState()

  if (!user) redirect("/auth/login")
  if (!isAdmin) {
    return (
      <main className="flex min-h-svh flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Access denied</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground text-pretty">
          Your account ({user.email}) is not an admin. Add your email to the allowlist in{" "}
          <code className="rounded bg-muted px-1 py-0.5">lib/admin.ts</code> or the{" "}
          <code className="rounded bg-muted px-1 py-0.5">ADMIN_EMAILS</code> environment variable.
        </p>
        <Link href="/" className="mt-6 text-sm font-medium text-primary underline-offset-4 hover:underline">
          Back to store
        </Link>
      </main>
    )
  }

  const supabase = await createClient()
  const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false })
  const products = (data ?? []) as Product[]

  const totalValue = products.reduce((sum, p) => sum + Number(p.price), 0)
  const presets = products.filter((p) => p.category === "lightroom-preset").length
  const reels = products.filter((p) => p.category === "reels-template").length

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/admin" className="flex items-center gap-2">
            <Aperture className="h-6 w-6 text-primary" />
            <span className="text-lg font-semibold tracking-tight">PixelTone CMS</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              View store
            </Link>
            <UserMenu email={user.email ?? ""} isAdmin={isAdmin} />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your digital products and catalog.</p>
        </div>

        <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard icon={<Boxes className="h-5 w-5 text-primary" />} label="Total products" value={String(products.length)} />
          <StatCard
            icon={<LayoutGrid className="h-5 w-5 text-primary" />}
            label="Presets / Reels"
            value={`${presets} / ${reels}`}
          />
          <StatCard
            icon={<DollarSign className="h-5 w-5 text-primary" />}
            label="Catalog value"
            value={formatPrice(totalValue)}
          />
        </div>

        <AdminProducts initialProducts={products} />
      </main>
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  )
}
