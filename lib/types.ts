export type ProductCategory = "lightroom-preset" | "reels-template"

export type Product = {
  id: string
  title: string
  description: string
  price: number
  category: ProductCategory
  cover_pathname: string | null
  file_pathname: string | null
  file_name: string | null
  created_at: string
}

export type CartItem = {
  id: string
  user_id: string
  product_id: string
  created_at: string
  products?: Product
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  "lightroom-preset": "Lightroom Preset",
  "reels-template": "Reels Template",
}

export function formatPrice(price: number): string {
  if (!price || price <= 0) return "Free"
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price)
}
