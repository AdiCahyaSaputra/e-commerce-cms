"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ShoppingBag, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/types"

export function CartActions({
  items,
}: {
  items: { productId: string; title: string; price: number }[]
}) {
  const router = useRouter()
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [isCheckingOut, setIsCheckingOut] = useState(false)

  const total = items.reduce((sum, item) => sum + item.price, 0)

  const handleRemove = async (productId: string) => {
    setRemovingId(productId)
    try {
      const res = await fetch(`/api/cart/${productId}`, { method: "DELETE" })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ?? "Failed to remove item")
      }
      toast.success("Removed from cart")
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove item")
    } finally {
      setRemovingId(null)
    }
  }

  const handleCheckout = async () => {
    setIsCheckingOut(true)
    try {
      const res = await fetch("/api/cart/checkout", { method: "POST" })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ?? "Checkout failed")
      }
      toast.success("Purchase complete! Your downloads are in your library.")
      router.push("/library")
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed")
    } finally {
      setIsCheckingOut(false)
    }
  }

  return (
    <div className="space-y-6">
      <ul className="divide-y divide-border rounded-xl border border-border">
        {items.map((item) => (
          <li key={item.productId} className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{item.title}</p>
              <p className="text-sm text-primary">{formatPrice(item.price)}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${item.title} from cart`}
              disabled={removingId === item.productId || isCheckingOut}
              onClick={() => handleRemove(item.productId)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="text-2xl font-semibold">{formatPrice(total)}</p>
        </div>
        <Button size="lg" onClick={handleCheckout} disabled={isCheckingOut || items.length === 0}>
          <ShoppingBag className="mr-2 h-4 w-4" />
          {isCheckingOut ? "Processing..." : "Checkout"}
        </Button>
      </div>
    </div>
  )
}
