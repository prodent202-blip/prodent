import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type AdminStat = {
  label: string
  value: number | string
  icon: LucideIcon
  tone?: 'blue' | 'navy' | 'steel'
}

const tones = {
  blue: 'bg-[var(--admin-primary-fixed)] text-accent',
  navy: 'bg-accent/10 text-accent',
  steel: 'bg-secondary text-secondary-foreground',
}

export function AdminStatCards({ items }: { items: AdminStat[] }) {
  return (
    <div className={cn('grid gap-6', items.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center gap-4 rounded-lg border border-border bg-card p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.05)]"
        >
          <div
            className={cn(
              'flex size-12 shrink-0 items-center justify-center rounded-full',
              tones[item.tone ?? 'blue'],
            )}
          >
            <item.icon className="size-5" />
          </div>
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{item.label}</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground">{item.value}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
