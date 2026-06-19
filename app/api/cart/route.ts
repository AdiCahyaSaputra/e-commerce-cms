import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "You must be signed in to add to cart" }, { status: 401 })
  }

  try {
    const { productId } = await request.json()
    if (!productId) {
      return NextResponse.json({ error: "Missing productId" }, { status: 400 })
    }

    const { data: product } = await supabase.from("products").select("id").eq("id", productId).maybeSingle()
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const { data: purchase } = await supabase
      .from("purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("product_id", productId)
      .maybeSingle()

    if (purchase) {
      return NextResponse.json({ error: "You already own this product" }, { status: 400 })
    }

    const { error } = await supabase.from("cart_items").insert({ user_id: user.id, product_id: productId })

    // Ignore unique-violation: already in cart.
    if (error && error.code !== "23505") throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[cart] Add error:", error)
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : ""
    if (code === "PGRST205") {
      return NextResponse.json(
        {
          error:
            "Cart is not set up yet. Run supabase/migrations/20250619000000_cart_items.sql in the Supabase SQL editor.",
        },
        { status: 503 },
      )
    }
    return NextResponse.json({ error: "Failed to add to cart" }, { status: 500 })
  }
}
