import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ImageIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ProductActions } from "@/components/product-actions"
import { Badge } from "@/components/ui/badge"
import { type Product, CATEGORY_LABELS, formatPrice } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data } = await supabase.from("products").select("*").eq("id", id).single()
  if (!data) notFound()
  const product = data as Product

  const user = await getCurrentUser()
  let owned = false
  let inCart = false
  if (user) {
    const { data: purchase } = await supabase
      .from("purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("product_id", id)
      .maybeSingle()
    owned = Boolean(purchase)

    if (!owned) {
      const { data: cartItem } = await supabase
        .from("cart_items")
        .select("id")
        .eq("user_id", user.id)
        .eq("product_id", id)
        .maybeSingle()
      inCart = Boolean(cartItem)
    }
  }

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to catalog
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-border bg-muted">
            <div className="relative aspect-[4/3] w-full">
              {product.cover_pathname ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/cover?productId=${product.id}`}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <ImageIcon className="h-10 w-10" />
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col">
            <Badge variant="secondary" className="w-fit">
              {CATEGORY_LABELS[product.category]}
            </Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance">{product.title}</h1>
            <p className="mt-2 text-2xl font-semibold text-primary">{formatPrice(product.price)}</p>
            <p className="mt-6 whitespace-pre-line leading-relaxed text-muted-foreground text-pretty">
              {product.description || "No description provided."}
            </p>

            <div className="mt-8">
              <ProductActions
                productId={product.id}
                owned={owned}
                inCart={inCart}
                isSignedIn={Boolean(user)}
              />
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
