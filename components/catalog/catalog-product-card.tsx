'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Product } from '@/lib/types/catalog'
import { buildProductWhatsAppLink, type ContactInfo } from '@/lib/contact'
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon'
import { cn } from '@/lib/utils'

type CatalogProductCardProps = {
  product: Product
  contact: ContactInfo
}

function productImageUrls(product: Product): string[] {
  if (product.images?.length) {
    return product.images.map((img) => img.image_url)
  }
  return product.image_url ? [product.image_url] : []
}

export function CatalogProductCard({ product, contact }: CatalogProductCardProps) {
  const whatsappHref = buildProductWhatsAppLink(contact, product.name)
  const urls = productImageUrls(product)
  const [index, setIndex] = useState(0)
  const src = urls[index] ?? '/placeholder.svg'
  const hasGallery = urls.length > 1

  function show(next: number) {
    setIndex((next + urls.length) % urls.length)
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <Image
          src={src}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={cn(
            'object-cover',
            hasGallery ? '' : 'transition-transform duration-500 group-hover:scale-105',
          )}
        />
        {hasGallery ? (
          <>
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
        {product.description ? (
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
            {product.description}
          </p>
        ) : null}
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#20bd5a]"
        >
          <WhatsAppIcon className="size-4" />
          Enquire on WhatsApp
        </a>
      </div>
    </article>
  )
}
