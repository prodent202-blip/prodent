import { ShieldCheck, Globe, MapPin } from 'lucide-react'
import { pdpContent } from '@/lib/site-config'
import { getProductBadges, type Product } from '@/lib/types/catalog'

const fallbackIcons = [Globe, ShieldCheck, MapPin] as const

type ProductBadgeRowProps = {
  product: Product
}

export function ProductBadgeRow({ product }: ProductBadgeRowProps) {
  const custom = getProductBadges(product)
  const labels = custom.length > 0 ? custom : pdpContent.badges.map((b) => b.label)

  return (
    <ul className="flex flex-wrap gap-2">
      {labels.map((label, i) => {
        const Icon = fallbackIcons[i % fallbackIcons.length]
        return (
          <li
            key={label}
            className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold tracking-wide text-secondary-foreground uppercase"
          >
            <Icon className="size-3.5 text-primary" aria-hidden="true" />
            {label}
          </li>
        )
      })}
    </ul>
  )
}
