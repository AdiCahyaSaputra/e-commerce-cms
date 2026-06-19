import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { getAuthState } from "@/lib/auth"

export async function POST(request: NextRequest) {
  const { isAdmin } = await getAuthState()
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null
    const kind = (formData.get("kind") as string | null) ?? "file"

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const blob = await put(`${kind}/${Date.now()}-${file.name}`, file, {
      access: "public",
    })

    return NextResponse.json({ pathname: blob.pathname, fileName: file.name })
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
