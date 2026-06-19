import { type NextRequest, NextResponse } from "next/server"
import { get } from "@vercel/blob"
import { createClient } from "@/lib/supabase/server"

// Serves product cover images. Covers are marketing material and are public,
// but we only serve pathnames that actually belong to a product's cover.
export async function GET(request: NextRequest) {
  const productId = request.nextUrl.searchParams.get("productId")
  if (!productId) {
    return NextResponse.json({ error: "Missing productId" }, { status: 400 })
  }

  try {
    const supabase = await createClient()
    const { data: product } = await supabase.from("products").select("cover_pathname").eq("id", productId).single()

    if (!product?.cover_pathname) {
      return new NextResponse("Not found", { status: 404 })
    }

    const result = await get(product.cover_pathname, {
      access: "private",
      ifNoneMatch: request.headers.get("if-none-match") ?? undefined,
    })

    if (!result) {
      return new NextResponse("Not found", { status: 404 })
    }

    if (result.statusCode === 304) {
      return new NextResponse(null, {
        status: 304,
        headers: { ETag: result.blob.etag, "Cache-Control": "public, max-age=3600" },
      })
    }

    return new NextResponse(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType,
        ETag: result.blob.etag,
        "Cache-Control": "public, max-age=3600",
      },
    })
  } catch (error) {
    console.error("[v0] Cover serve error:", error)
    return NextResponse.json({ error: "Failed to serve cover" }, { status: 500 })
  }
}
