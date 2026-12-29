import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ScanLine } from 'lucide-react'
import type { Category } from '@/lib/types/catalog'

type CategoryCardProps = {
  category: Category
  catalogSlug: string
  coverUrl?: string | null
  productCount?: number
}

export function CategoryCard({ category, catalogSlug, coverUrl, productCount }: CategoryCardProps) {
  return (
    <Link
      href={`/catalog/${catalogSlug}/${category.slug}`}
      className="group relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_20px_60px_-30px_color-mix(in_oklch,var(--primary)_50%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transform-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      {coverUrl ? <Image src={coverUrl} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none" /> : (
        <div aria-hidden="true" className="hero-stage absolute inset-0 grid place-items-center"><div className="hero-grid absolute inset-0 opacity-70" /><ScanLine className="relative size-14 text-primary/70" strokeWidth={1.2} /></div>
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/5" />
      <div className="relative flex flex-1 flex-col gap-3 p-6 text-white sm:p-8">
        <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{category.name}</h3>
        <span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-white">
          {productCount !== undefined ? `${productCount} ${productCount === 1 ? 'product' : 'products'} · ` : ''}View products
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1.5" />
        </span>
      </div>
    </Link>
  )
}
