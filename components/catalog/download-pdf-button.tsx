import { Download } from 'lucide-react'
import { cn } from '@/lib/utils'

type DownloadPdfButtonProps = {
  href: string
  label?: string
  className?: string
}

export function DownloadPdfButton({
  href,
  label = 'Download PDF',
  className,
}: DownloadPdfButtonProps) {
  return (
    <a
      href={href}
      className={cn(
        'inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-background/55 px-4 text-sm font-semibold text-foreground shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        className,
      )}
    >
      <Download className="size-4" aria-hidden="true" />
      {label}
    </a>
  )
}
