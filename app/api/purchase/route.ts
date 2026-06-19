import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Mocked checkout: records a purchase for the signed-in user without any
// payment provider. Swap this out for a real Stripe flow later.
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "You must be signed in to purchase" }, { status: 401 })
  }

  try {
    const { productId } = await request.json()
    if (!productId) {
      return NextResponse.json({ error: "Missing productId" }, { status: 400 })
    }

    // Insert scoped to the authenticated user (RLS enforces auth.uid() = user_id).
    const { error } = await supabase.from("purchases").insert({ user_id: user.id, product_id: productId })

    // Ignore unique-violation: already owned.
    if (error && error.code !== "23505") throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Purchase error:", error)
    return NextResponse.json({ error: "Purchase failed" }, { status: 500 })
  }
}
