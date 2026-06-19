import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Mocked checkout: purchases all cart items for the signed-in user.
export async function POST() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "You must be signed in to checkout" }, { status: 401 })
  }

  try {
    const { data: cartItems, error: cartError } = await supabase
      .from("cart_items")
      .select("product_id")
      .eq("user_id", user.id)

    if (cartError) throw cartError

    if (!cartItems?.length) {
      return NextResponse.json({ error: "Your cart is empty" }, { status: 400 })
    }

    for (const item of cartItems) {
      const { error } = await supabase.from("purchases").insert({
        user_id: user.id,
        product_id: item.product_id,
      })

      // Ignore unique-violation: already owned.
      if (error && error.code !== "23505") throw error
    }

    const { error: clearError } = await supabase.from("cart_items").delete().eq("user_id", user.id)

    if (clearError) throw clearError

    return NextResponse.json({ success: true, count: cartItems.length })
  } catch (error) {
    console.error("[cart] Checkout error:", error)
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 })
  }
}
