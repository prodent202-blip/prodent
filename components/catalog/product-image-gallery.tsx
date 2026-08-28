'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getProductImageUrls, type Product } from '@/lib/types/catalog'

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
  const src = urls[index] ?? '/placeholder.svg'
  const hasGallery = urls.length > 1
  const isDetail = size === 'detail'

  function show(next: number) {
    setIndex((next + urls.length) % urls.length)
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-secondary',
        isDetail ? 'aspect-[4/3] sm:aspect-[16/10]' : 'aspect-[4/3]',
        className,
      )}
    >
      <Image
        src={src}
        alt={product.name}
        fill
        priority={priority}
        sizes={
          isDetail
            ? '(max-width: 768px) 100vw, 672px'
            : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
        }
        className={cn(
          'object-cover',
          hasGallery || isDetail ? '' : 'transition-transform duration-500 group-hover:scale-105',
        )}
      />
      {hasGallery ? (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => show(index - 1)}
            className={cn(
              'absolute top-1/2 left-2 z-10 inline-flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-foreground shadow-sm transition-colors hover:bg-white',
              isDetail ? 'size-10' : 'size-8',
            )}
          >
            <ChevronLeft className={isDetail ? 'size-5' : 'size-4'} />
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => show(index + 1)}
            className={cn(
              'absolute top-1/2 right-2 z-10 inline-flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-foreground shadow-sm transition-colors hover:bg-white',
              isDetail ? 'size-10' : 'size-8',
            )}
          >
            <ChevronRight className={isDetail ? 'size-5' : 'size-4'} />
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
                  'rounded-full transition-colors',
                  isDetail ? 'size-2.5' : 'size-2',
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
