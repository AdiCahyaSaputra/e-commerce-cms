import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ productId: string }> },
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "You must be signed in" }, { status: 401 })
  }

  try {
    const { productId } = await params
    if (!productId) {
      return NextResponse.json({ error: "Missing productId" }, { status: 400 })
    }

    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", productId)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[cart] Remove error:", error)
    return NextResponse.json({ error: "Failed to remove from cart" }, { status: 500 })
  }
}
