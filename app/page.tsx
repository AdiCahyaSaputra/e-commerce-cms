import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { SiteHeader } from "@/components/site-header"
import { ProductCard } from "@/components/product-card"
import { SiteFooter } from "@/components/site-footer"
import { CategoryFilter } from "@/components/category-filter"
import type { Product, ProductCategory } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category } = await searchParams
  const supabase = await createClient()

  let query = supabase.from("products").select("*").order("created_at", { ascending: false })
  if (category === "lightroom-preset" || category === "reels-template") {
    query = query.eq("category", category)
  }
  const { data } = await query
  const products = (data ?? []) as Product[]

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="border-b border-border">
          <div className="mx-auto max-w-6xl px-4 py-20 text-center md:py-28">
            <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Premium assets for content creators
            </div>
            <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight text-balance md:text-6xl">
              Presets and Reels templates that make your content shine
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground text-pretty md:text-lg">
              A curated library of Lightroom presets and Instagram Reels templates. Buy once, download instantly, and
              level up your feed.
            </p>
            <div className="mt-8 flex items-center justify-center gap-3">
              <Link
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Browse the catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <section id="catalog" className="mx-auto max-w-6xl px-4 py-12">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Browse the catalog</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {products.length} {products.length === 1 ? "product" : "products"} available
              </p>
            </div>
            <CategoryFilter active={(category as ProductCategory) ?? "all"} />
          </div>

          {products.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-16 text-center">
              <p className="text-muted-foreground">No products here yet. Check back soon.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
