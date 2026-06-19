"use client"

import type React from "react"

import { useState } from "react"
import { Loader2, Upload, X } from "lucide-react"
import { toast } from "sonner"
import { type Product, type ProductCategory, CATEGORY_LABELS } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type UploadState = { pathname: string | null; fileName: string | null; uploading: boolean }

export function ProductForm({
  product,
  onClose,
  onSaved,
}: {
  product: Product | null
  onClose: () => void
  onSaved: () => void
}) {
  const [title, setTitle] = useState(product?.title ?? "")
  const [description, setDescription] = useState(product?.description ?? "")
  const [price, setPrice] = useState(product?.price != null ? String(product.price) : "")
  const [category, setCategory] = useState<ProductCategory>(product?.category ?? "lightroom-preset")
  const [saving, setSaving] = useState(false)

  const [cover, setCover] = useState<UploadState>({
    pathname: product?.cover_pathname ?? null,
    fileName: product?.cover_pathname ? "Current image" : null,
    uploading: false,
  })
  const [file, setFile] = useState<UploadState>({
    pathname: product?.file_pathname ?? null,
    fileName: product?.file_name ?? null,
    uploading: false,
  })

  const uploadFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "cover" | "file",
    setter: React.Dispatch<React.SetStateAction<UploadState>>,
  ) => {
    const selected = e.target.files?.[0]
    if (!selected) return

    setter((s) => ({ ...s, uploading: true }))
    try {
      const formData = new FormData()
      formData.append("file", selected)
      formData.append("kind", kind)
      const res = await fetch("/api/upload", { method: "POST", body: formData })
      if (!res.ok) throw new Error("Upload failed")
      const data = await res.json()
      setter({ pathname: data.pathname, fileName: data.fileName, uploading: false })
      toast.success(`${kind === "cover" ? "Cover" : "File"} uploaded`)
    } catch {
      setter((s) => ({ ...s, uploading: false }))
      toast.error("Upload failed")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error("Title is required")
      return
    }
    setSaving(true)
    try {
      const payload = {
        title: title.trim(),
        description,
        price,
        category,
        cover_pathname: cover.pathname,
        file_pathname: file.pathname,
        file_name: file.fileName,
      }
      const res = await fetch(product ? `/api/products/${product.id}` : "/api/products", {
        method: product ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("Save failed")
      toast.success(product ? "Product updated" : "Product created")
      onSaved()
    } catch {
      toast.error("Failed to save product")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
      <div className="my-8 w-full max-w-lg rounded-xl border border-border bg-card p-6">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-semibold tracking-tight">{product ? "Edit product" : "New product"}</h3>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's included, how to install, etc."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="price">Price (USD)</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as ProductCategory)}>
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <UploadField
            label="Cover image"
            accept="image/*"
            state={cover}
            onChange={(e) => uploadFile(e, "cover", setCover)}
          />

          <UploadField
            label="Product file (delivered to buyers)"
            accept="*"
            state={file}
            onChange={(e) => uploadFile(e, "file", setFile)}
          />

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || cover.uploading || file.uploading}>
              {saving ? "Saving..." : product ? "Save changes" : "Create product"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

function UploadField({
  label,
  accept,
  state,
  onChange,
}: {
  label: string
  accept: string
  state: UploadState
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <label className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-border bg-background px-4 py-3 text-sm transition-colors hover:border-primary/50">
        {state.uploading ? (
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
        ) : (
          <Upload className="h-4 w-4 text-muted-foreground" />
        )}
        <span className="truncate text-muted-foreground">
          {state.uploading ? "Uploading..." : state.fileName ? state.fileName : "Choose a file to upload"}
        </span>
        <input type="file" accept={accept} className="hidden" onChange={onChange} disabled={state.uploading} />
      </label>
    </div>
  )
}
