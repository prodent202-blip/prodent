import { pdpCardClass } from '@/components/catalog/pdp-card'
import { pdpContent } from '@/lib/site-config'
import { cn } from '@/lib/utils'

type PdpBrandCardsProps = {
  /** When true, stack both cards in one column (beside the spec table). */
  stacked?: boolean
}

export function PdpBrandCards({ stacked = true }: PdpBrandCardsProps) {
  const cards = [pdpContent.whyPakistan, pdpContent.mauritianPresence]

  return (
    <div className={cn(stacked ? 'flex flex-col gap-4' : 'grid auto-rows-fr grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6')}>
      {cards.map((card) => (
        <section key={card.title} className={`${pdpCardClass} flex h-full flex-col p-6 sm:p-8`}>
          <h2 className="font-heading text-lg font-bold tracking-tight text-foreground">
            {card.title}
          </h2>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{card.body}</p>
        </section>
      ))}
    </div>
  )
}
