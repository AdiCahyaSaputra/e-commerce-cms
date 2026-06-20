import Link from "next/link"
import { ImageIcon } from "lucide-react"
import { type Product, CATEGORY_LABELS, formatPrice } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import Image from 'next/image'

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/50"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {product.cover_pathname ? (
          // eslint-disable-next-line @next/next/no-img-element
          <Image
            src={`/api/cover?productId=${product.id}`}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ImageIcon className="h-8 w-8" />
          </div>
        )}
        <Badge variant="secondary" className="absolute left-3 top-3 backdrop-blur">
          {CATEGORY_LABELS[product.category]}
        </Badge>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="font-medium leading-tight text-balance">{product.title}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground text-pretty">{product.description}</p>
        <p className="mt-3 font-semibold text-primary">{formatPrice(product.price)}</p>
      </div>
    </Link>
  )
}
