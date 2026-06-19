import Link from "next/link"
import { ImageIcon, ShoppingCart } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { CartActions } from "@/components/cart-actions"
import { buttonVariants } from "@/components/ui/button"
import { type Product } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function CartPage() {
  const user = await getCurrentUser()
  const supabase = await createClient()

  const { data: cartItems } = await supabase
    .from("cart_items")
    .select("product_id, created_at, products(*)")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })

  const items = (cartItems ?? [])
    .map((row) => row.products as unknown as Product)
    .filter((p): p is Product => Boolean(p))

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
        <div className="mb-8 flex items-center gap-3">
          <ShoppingCart className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-semibold tracking-tight">Your cart</h1>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-16 text-center">
            <p className="text-muted-foreground">Your cart is empty.</p>
            <Link href="/" className={buttonVariants({ className: "mt-4" })}>
              Browse the catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {items.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  className="overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/50"
                >
                  <div className="relative aspect-[4/3] bg-muted">
                    {product.cover_pathname ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`/api/cover?productId=${product.id}`}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <ImageIcon className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <p className="truncate p-2 text-sm font-medium">{product.title}</p>
                </Link>
              ))}
            </div>

            <CartActions
              items={items.map((p) => ({
                productId: p.id,
                title: p.title,
                price: p.price,
              }))}
            />
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}
