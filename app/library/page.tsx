import Link from "next/link"
import { Download, ImageIcon, Library } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { type Product, CATEGORY_LABELS } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function LibraryPage() {
  const user = await getCurrentUser()
  const supabase = await createClient()

  const { data: purchases } = await supabase
    .from("purchases")
    .select("product_id, created_at, products(*)")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })

  const items = (purchases ?? [])
    .map((p) => p.products as unknown as Product)
    .filter((p): p is Product => Boolean(p))

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <div className="mb-8 flex items-center gap-3">
          <Library className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-semibold tracking-tight">My library</h1>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-16 text-center">
            <p className="text-muted-foreground">You haven&apos;t purchased anything yet.</p>
            <Link href="/" className={buttonVariants({ className: "mt-4" })}>
              Browse the catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((product) => (
              <div key={product.id} className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
                <div className="relative aspect-[4/3] w-full bg-muted">
                  {product.cover_pathname ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/api/cover?productId=${product.id}`}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <ImageIcon className="h-8 w-8" />
                    </div>
                  )}
                  <Badge variant="secondary" className="absolute left-3 top-3">
                    {CATEGORY_LABELS[product.category]}
                  </Badge>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <h3 className="font-medium leading-tight">{product.title}</h3>
                  <a
                    href={`/api/download?productId=${product.id}`}
                    className={buttonVariants({ size: "sm", className: "mt-auto" })}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}
