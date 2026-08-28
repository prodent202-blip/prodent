'use client'

import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

type ProductImageLightboxProps = {
  urls: string[]
  index: number
  alt: string
  onIndexChange: (index: number) => void
  onClose: () => void
}

export function ProductImageLightbox({
  urls,
  index,
  alt,
  onIndexChange,
  onClose,
}: ProductImageLightboxProps) {
  const src = urls[index] ?? '/placeholder.svg'
  const hasGallery = urls.length > 1

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
      if (!hasGallery) return
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        onIndexChange((index - 1 + urls.length) % urls.length)
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        onIndexChange((index + 1) % urls.length)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [hasGallery, index, onClose, onIndexChange, urls.length])

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${alt} — image ${index + 1} of ${urls.length}`}
      className="fixed inset-0 z-[100]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black/90"
        onClick={onClose}
      />

      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute top-4 right-4 z-20 inline-flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
      >
        <X className="size-5" />
      </button>

      {hasGallery ? (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => onIndexChange((index - 1 + urls.length) % urls.length)}
            className="absolute top-1/2 left-3 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-foreground shadow-md transition-colors hover:bg-primary hover:text-primary-foreground sm:left-6"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => onIndexChange((index + 1) % urls.length)}
            className="absolute top-1/2 right-3 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-foreground shadow-md transition-colors hover:bg-primary hover:text-primary-foreground sm:right-6"
          >
            <ChevronRight className="size-5" />
          </button>
        </>
      ) : null}

      <div className="pointer-events-none relative z-10 flex h-full items-center justify-center p-12 sm:p-16">
        <div className="pointer-events-auto relative max-h-[85vh] max-w-[90vw]" onClick={(event) => event.stopPropagation()}>
          <Image
            src={src}
            alt={alt}
            width={1600}
            height={1200}
            className="h-auto max-h-[85vh] w-auto max-w-[90vw] object-contain"
            sizes="90vw"
            priority
          />
        </div>
      </div>
    </div>,
    document.body,
  )
}
