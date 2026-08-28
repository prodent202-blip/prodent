import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type BreadcrumbItem = {
  label: string
  href?: string
}

type CatalogBreadcrumbProps = {
  items: BreadcrumbItem[]
  className?: string
  /** `plain` is the light PDP trail (muted-teal links on the page background). */
  variant?: 'default' | 'plain'
}

export function CatalogBreadcrumb({
  items,
  className,
  variant = 'default',
}: CatalogBreadcrumbProps) {
  const plain = variant === 'plain'

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        'flex flex-wrap items-center gap-1.5',
        plain ? 'text-xs' : 'text-sm',
        className,
      )}
    >
      {items.map((item, i) => {
        const isLast = i === items.length - 1
        return (
          <span key={`${item.label}-${i}`} className="inline-flex items-center gap-1.5">
            {i > 0 ? (
              <ChevronRight
                className={cn('size-3.5', plain ? 'text-primary/35' : 'text-muted-foreground')}
                aria-hidden="true"
              />
            ) : null}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className={cn(
                  'transition-colors',
                  plain
                    ? 'text-primary/70 hover:text-primary'
                    : 'text-muted-foreground hover:text-primary',
                )}
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={cn(
                  isLast ? 'font-medium' : '',
                  isLast ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {item.label}
              </span>
            )}
          </span>
        )
      })}
    </nav>
  )
}
