import { type NextRequest, NextResponse } from "next/server"
import { del } from "@vercel/blob"
import { getAuthState } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { isAdmin } = await getAuthState()
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  try {
    const { id } = await params
    const body = await request.json()
    const updates: Record<string, unknown> = {}

    for (const key of ["title", "description", "price", "category", "cover_pathname", "file_pathname", "file_name"]) {
      if (key in body) updates[key] = key === "price" ? Number(body[key]) || 0 : body[key]
    }

    const supabase = createAdminClient()
    const { data, error } = await supabase.from("products").update(updates).eq("id", id).select().single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Update product error:", error)
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { isAdmin } = await getAuthState()
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  try {
    const { id } = await params
    const supabase = createAdminClient()

    const { data: product } = await supabase
      .from("products")
      .select("cover_pathname, file_pathname")
      .eq("id", id)
      .single()

    const { error } = await supabase.from("products").delete().eq("id", id)
    if (error) throw error

    // Best-effort cleanup of blob assets.
    for (const pathname of [product?.cover_pathname, product?.file_pathname]) {
      if (pathname) {
        try {
          await del(pathname)
        } catch (e) {
          console.error("[v0] Blob delete error:", e)
        }
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete product error:", error)
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 })
  }
}
