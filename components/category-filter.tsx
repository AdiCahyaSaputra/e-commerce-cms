import Link from "next/link"
import { cn } from "@/lib/utils"

const FILTERS = [
  { label: "All", value: "all", href: "/#catalog" },
  { label: "Presets", value: "lightroom-preset", href: "/?category=lightroom-preset#catalog" },
  { label: "Reels", value: "reels-template", href: "/?category=reels-template#catalog" },
]

export function CategoryFilter({ active }: { active: string }) {
  return (
    <div className="inline-flex rounded-lg border border-border bg-card p-1">
      {FILTERS.map((filter) => (
        <Link
          key={filter.value}
          href={filter.href}
          className={cn(
            "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            active === filter.value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {filter.label}
        </Link>
      ))}
    </div>
  )
}
