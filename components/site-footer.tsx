import { Aperture } from "lucide-react"

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
        <div className="flex items-center gap-2">
          <Aperture className="h-5 w-5 text-primary" />
          <span className="font-semibold tracking-tight">PixelTone</span>
        </div>
        <p className="text-sm text-muted-foreground">
          {`\u00A9 ${new Date().getFullYear()} PixelTone. Digital products for creators.`}
        </p>
      </div>
    </footer>
  )
}
