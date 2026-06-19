"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Download, ShoppingBag, ShoppingCart } from "lucide-react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"

export function ProductActions({
	productId,
	owned,
	inCart,
	isSignedIn,
}: {
	productId: string
	owned: boolean
	inCart: boolean
	isSignedIn: boolean
}) {
	const router = useRouter()
	const [isBuying, setIsBuying] = useState(false)
	const [isAdding, setIsAdding] = useState(false)

	const handleBuy = async () => {
		if (!isSignedIn) {
			router.push("/auth/login")
			return
		}
		setIsBuying(true)
		try {
			const res = await fetch("/api/purchase", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ productId }),
			})
			if (!res.ok) {
				const data = await res.json().catch(() => ({}))
				throw new Error(data.error ?? "Purchase failed")
			}
			toast.success("Purchase complete! The download is now unlocked.")
			router.refresh()
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Purchase failed")
		} finally {
			setIsBuying(false)
		}
	}

	const handleAddToCart = async () => {
		if (!isSignedIn) {
			router.push("/auth/login")
			return
		}
		setIsAdding(true)
		try {
			const res = await fetch("/api/cart", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ productId }),
			})
			if (!res.ok) {
				const data = await res.json().catch(() => ({}))
				throw new Error(data.error ?? "Failed to add to cart")
			}
			toast.success("Added to cart")
			router.refresh()
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Failed to add to cart")
		} finally {
			setIsAdding(false)
		}
	}

	if (owned) {
		return (
			<div className="flex flex-col gap-3">
				<p className="text-sm font-medium text-primary">You own this product.</p>
				<a
					href={`/api/download?productId=${productId}`}
					className={buttonVariants({ size: "lg" })}
				>
					<Download className="mr-2 h-4 w-4" />
					Download files
				</a>
			</div>
		)
	}

	return (
		<div className="flex flex-col gap-3 sm:flex-row">
			<Button size="lg" onClick={handleBuy} disabled={isBuying || isAdding}>
				<ShoppingBag className="mr-2 h-4 w-4" />
				{isBuying ? "Processing..." : isSignedIn ? "Buy now" : "Sign in to buy"}
			</Button>
			<Button
				size="lg"
				variant="outline"
				onClick={handleAddToCart}
				disabled={isBuying || isAdding || inCart}
			>
				<ShoppingCart className="mr-2 h-4 w-4" />
				{isAdding ? "Adding..." : inCart ? "In cart" : "Add to cart"}
			</Button>
		</div>
	)
}
