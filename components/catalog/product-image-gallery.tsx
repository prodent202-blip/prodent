'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getProductImageUrls, type Product } from '@/lib/types/catalog'
import { pdpCardClass } from '@/components/catalog/pdp-card'
import { ProductImageLightbox } from '@/components/catalog/product-image-lightbox'

type ProductImageGalleryProps = {
  product: Product
  size?: 'card' | 'detail'
  className?: string
  priority?: boolean
}

export function ProductImageGallery({
  product,
  size = 'card',
  className,
  priority = false,
}: ProductImageGalleryProps) {
  const urls = getProductImageUrls(product)
  const [index, setIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const src = urls[index] ?? '/placeholder.svg'
  const hasGallery = urls.length > 1
  const isDetail = size === 'detail'

  function show(next: number) {
    setIndex((next + urls.length) % urls.length)
  }

  const image = (
    <Image
      src={src}
      alt={product.name}
      fill
      priority={priority}
      sizes={
        isDetail
          ? '(max-width: 1024px) 100vw, 33vw'
          : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
      }
      className={cn(
        isDetail ? 'object-contain' : 'object-cover',
        hasGallery || isDetail ? '' : 'transition-transform duration-500 group-hover:scale-105',
      )}
    />
  )

  if (isDetail) {
    return (
      <div className={cn('flex flex-col gap-3', className)}>
        <div className={cn(pdpCardClass, 'p-4 sm:p-6')}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`View ${product.name} full screen`}
              className="group absolute inset-0 cursor-zoom-in"
            >
              {image}
              <span className="pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/15" />
              <span className="pointer-events-none absolute right-3 bottom-3 inline-flex size-9 items-center justify-center rounded-full bg-white/90 text-foreground opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                <ZoomIn className="size-4" aria-hidden="true" />
              </span>
            </button>
            {hasGallery ? (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={(event) => {
                    event.stopPropagation()
                    show(index - 1)
                  }}
                  className="absolute top-1/2 left-3 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-foreground shadow-md transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={(event) => {
                    event.stopPropagation()
                    show(index + 1)
                  }}
                  className="absolute top-1/2 right-3 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-foreground shadow-md transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  <ChevronRight className="size-4" />
                </button>
              </>
            ) : null}
          </div>
        </div>
        {hasGallery ? (
          <div className="flex gap-2 overflow-x-auto pb-0.5">
            {urls.map((url, i) => (
              <button
                key={`${url}-${i}`}
                type="button"
                aria-label={`Show image ${i + 1} of ${urls.length}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={cn(
                  'relative size-14 shrink-0 overflow-hidden rounded-lg border bg-secondary transition-colors',
                  i === index
                    ? 'border-primary ring-2 ring-primary/30'
                    : 'border-border hover:border-primary/40',
                )}
              >
                <Image src={url} alt="" fill sizes="56px" className="object-cover" />
              </button>
            ))}
          </div>
        ) : null}
        {lightboxOpen ? (
          <ProductImageLightbox
            urls={urls.length ? urls : ['/placeholder.svg']}
            index={index}
            alt={product.name}
            onIndexChange={setIndex}
            onClose={() => setLightboxOpen(false)}
          />
        ) : null}
      </div>
    )
  }

  return (
    <div className={cn('relative aspect-[4/3] overflow-hidden bg-secondary', className)}>
      {image}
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
          <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5">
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
  )
}
