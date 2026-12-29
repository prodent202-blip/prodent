import type { ReactNode } from 'react'
import { CatalogBreadcrumb } from '@/components/catalog/breadcrumb'

type CatalogPageHeaderProps = {
  items: { label: string; href?: string }[]
  eyebrow: string
  title: string
  description: string
  count?: string
  action?: ReactNode
}

export function CatalogPageHeader({ items, eyebrow, title, description, count, action }: CatalogPageHeaderProps) {
  return (
    <header className="relative isolate overflow-hidden border-b border-border/70 bg-card/35">
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-[-8%] size-[28rem] rounded-full bg-primary/10 blur-[100px]" />
      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <CatalogBreadcrumb items={items} className="mb-7" />
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-primary">{eyebrow}</span>
              {count ? <span className="rounded-full border border-border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground">{count}</span> : null}
            </div>
            <h1 className="text-balance font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">{title}</h1>
            <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">{description}</p>
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      </div>
    </header>
  )
}
