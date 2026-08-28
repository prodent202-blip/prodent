import { pdpCardClass } from '@/components/catalog/pdp-card'
import type { ProductSpec } from '@/lib/types/catalog'
import { cn } from '@/lib/utils'

type ProductSpecTableProps = {
  specs: ProductSpec[]
  className?: string
}

export function ProductSpecTable({ specs, className }: ProductSpecTableProps) {
  if (specs.length === 0) return null

  return (
    <section className={cn(pdpCardClass, 'p-6 sm:p-8', className)}>
      <h2 className="font-heading text-lg font-bold tracking-tight text-foreground">
        Technical Specifications
      </h2>
      <dl className="mt-5 divide-y divide-border border-t border-border">
        {specs.map((spec) => (
          <div
            key={spec.label}
            className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:items-baseline sm:gap-6"
          >
            <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {spec.label}
            </dt>
            <dd className="text-sm font-medium tabular-nums text-foreground">{spec.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
