import { type NextRequest, NextResponse } from "next/server"
import { getAuthState } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"

export async function POST(request: NextRequest) {
  const { isAdmin } = await getAuthState()
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  try {
    const body = await request.json()
    const { title, description, price, category, cover_pathname, file_pathname, file_name } = body

    if (!title || typeof title !== "string") {
      return NextResponse.json({ error: "Title is required" }, { status: 400 })
    }

    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from("products")
      .insert({
        title,
        description: description ?? "",
        price: Number(price) || 0,
        category: category ?? "lightroom-preset",
        cover_pathname: cover_pathname ?? null,
        file_pathname: file_pathname ?? null,
        file_name: file_name ?? null,
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Create product error:", error)
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
