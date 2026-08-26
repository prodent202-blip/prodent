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
        'inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-secondary hover:shadow-md',
        className,
      )}
    >
      <Download className="size-4" aria-hidden="true" />
      {label}
    </a>
  )
}
