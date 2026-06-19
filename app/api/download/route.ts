import { type NextRequest, NextResponse } from "next/server"
import { get } from "@vercel/blob"
import { createClient } from "@/lib/supabase/server"

// Delivers the actual product file. Gated: the user must be signed in AND have
// a purchase record for this product.
export async function GET(request: NextRequest) {
  const productId = request.nextUrl.searchParams.get("productId")
  if (!productId) {
    return NextResponse.json({ error: "Missing productId" }, { status: 400 })
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { data: purchase } = await supabase
      .from("purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("product_id", productId)
      .maybeSingle()

    if (!purchase) {
      return NextResponse.json({ error: "You do not own this product" }, { status: 403 })
    }

    const { data: product } = await supabase
      .from("products")
      .select("file_pathname, file_name")
      .eq("id", productId)
      .single()

    if (!product?.file_pathname) {
      return new NextResponse("File not available", { status: 404 })
    }

    const result = await get(product.file_pathname, { access: "private" })
    if (!result) {
      return new NextResponse("Not found", { status: 404 })
    }

    return new NextResponse(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${product.file_name ?? "download"}"`,
        "Cache-Control": "private, no-store",
      },
    })
  } catch (error) {
    console.error("[v0] Download serve error:", error)
    return NextResponse.json({ error: "Failed to serve file" }, { status: 500 })
  }
}
