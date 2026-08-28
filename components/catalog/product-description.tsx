import { sanitizeProductHtml } from '@/lib/html'
import { cn } from '@/lib/utils'

type ProductDescriptionProps = {
  html: string | null | undefined
  className?: string
}

export function ProductDescription({ html, className }: ProductDescriptionProps) {
  const clean = sanitizeProductHtml(html)
  if (!clean) return null

  return (
    <div
      className={cn(
        'prose prose-teal max-w-none leading-relaxed',
        className,
      )}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  )
}
