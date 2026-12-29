import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import type { Catalog } from '@/lib/types/catalog'

type CatalogCardProps = {
  catalog: Catalog
  index?: number
  coverUrl?: string | null
  categoryCount?: number
}

export function CatalogCard({ catalog, index = 0, coverUrl, categoryCount }: CatalogCardProps) {
  return (
    <Link
      href={`/catalog/${catalog.slug}`}
      className="group relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_20px_60px_-30px_color-mix(in_oklch,var(--primary)_50%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transform-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="absolute inset-0">
        <Image src={coverUrl || '/images/sections/instrument-range.webp'} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/5" />
      </div>
      <div className="relative flex flex-1 flex-col gap-3 p-6 text-white sm:p-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-200">{String(index + 1).padStart(2, '0')} <span className="sr-only">Catalog</span></span>
        <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{catalog.name}</h3>
        {catalog.description ? (
          <p className="line-clamp-2 max-w-lg text-pretty text-sm leading-relaxed text-white/80">
            {catalog.description}
          </p>
        ) : null}
        <span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-white">
          {categoryCount !== undefined ? `${categoryCount} ${categoryCount === 1 ? 'category' : 'categories'} · ` : ''}View categories
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1.5" />
        </span>
      </div>
    </Link>
  )
}
