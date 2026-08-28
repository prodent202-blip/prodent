'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { ProductDescription } from '@/components/catalog/product-description'
import { sanitizeProductHtml, htmlToPlainText } from '@/lib/html'
import { cn } from '@/lib/utils'

type ProductDescriptionExpandableProps = {
  html: string | null | undefined
}

export function ProductDescriptionExpandable({ html }: ProductDescriptionExpandableProps) {
  const clean = sanitizeProductHtml(html)
  const [expanded, setExpanded] = useState(false)
  const [overflows, setOverflows] = useState(() => htmlToPlainText(clean).length > 180)
  const contentRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = contentRef.current
    if (!el || expanded) return

    const measure = () => {
      setOverflows(el.scrollHeight > el.clientHeight + 2)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [clean, expanded])

  if (!clean) return null

  return (
    <div className="mt-4">
      <div className="relative">
        <div
          ref={contentRef}
          className={cn(!expanded && 'max-h-[6.5rem] overflow-hidden')}
        >
          <ProductDescription
            html={clean}
            className="text-base leading-relaxed text-muted-foreground"
          />
        </div>
        {!expanded && overflows ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background to-transparent"
          />
        ) : null}
      </div>
      {overflows ? (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="mt-2 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      ) : null}
    </div>
  )
}
