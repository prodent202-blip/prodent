'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { Product } from '@/lib/types/catalog'
import { buildProductWhatsAppLink, type ContactInfo } from '@/lib/contact'
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon'
import { cn } from '@/lib/utils'
import { productHref } from '@/lib/catalog-links'

type CatalogProductCardProps = {
  product: Product
  contact: ContactInfo
  catalogSlug?: string
  categorySlug?: string
}

function productImageUrls(product: Product): string[] {
  if (product.images?.length) {
    return product.images.map((img) => img.image_url)
  }
  return product.image_url ? [product.image_url] : []
}

function cleanExcerpt(value: string | null): string {
  return (value ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\s{0,3}#{1,6}\s*/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*(?:[-*+•]|\d+[.)])\s+/gm, '')
    .replace(/[*_~`#[\]()>|]/g, ' ')
    .replace(/\b(?:description|product details|overview)\s*:?/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function CatalogProductCard({ product, contact, catalogSlug, categorySlug }: CatalogProductCardProps) {
  const whatsappHref = buildProductWhatsAppLink(contact, product.name)
  const urls = productImageUrls(product)
  const [index, setIndex] = useState(0)
  const src = urls[index] ?? '/placeholder.svg'
  const hasGallery = urls.length > 1

  function show(next: number) {
    setIndex((next + urls.length) % urls.length)
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#fafafa] shadow-[inset_0_1px_5px_rgba(15,23,42,0.08)]">
        <Image
          src={src}
          alt={urls.length ? `${product.name}, supplied by Prodent` : `${product.name}, product image unavailable`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={cn(
            'p-5 object-contain',
            hasGallery ? '' : 'transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none',
          )}
        />
        {hasGallery ? (
          <>
            <span className="absolute top-3 left-3 z-10 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white">+{urls.length - 1} photos</span>
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => show(index - 1)}
              className="absolute top-1/2 left-2 z-10 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-foreground shadow-sm transition-colors hover:bg-white"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => show(index + 1)}
              className="absolute top-1/2 right-2 z-10 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-foreground shadow-sm transition-colors hover:bg-white"
            >
              <ChevronRight className="size-4" />
            </button>
            <div className="absolute inset-x-0 bottom-2 z-10 flex justify-center gap-1.5">
              {urls.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show image ${i + 1} of ${urls.length}`}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                  className={cn(
                    'size-2 rounded-full transition-colors',
                    i === index ? 'bg-white' : 'bg-white/50 hover:bg-white/80',
                  )}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="text-lg font-semibold text-foreground">{product.name}</h3>
        {cleanExcerpt(product.description) ? (
          <p className="line-clamp-2 min-h-10 text-pretty text-sm leading-relaxed text-muted-foreground">
            {cleanExcerpt(product.description)}
          </p>
        ) : <p className="min-h-10 text-sm leading-relaxed text-muted-foreground">Contact us for product details and availability.</p>}
        <div className="mt-auto flex flex-col gap-2 sm:flex-row">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[#128c45] px-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#08783a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128c45]"
        >
          <WhatsAppIcon className="size-4" />
          Enquire on WhatsApp
        </a>
        {catalogSlug && categorySlug ? <Link href={productHref(catalogSlug, categorySlug, product.slug)} className="inline-flex h-10 items-center justify-center rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">View details</Link> : null}
        </div>
      </div>
    </article>
  )
}
