'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Product } from '@/lib/types/catalog'
import { buildProductWhatsAppLink, type ContactInfo } from '@/lib/contact'
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon'
import { ProductImageGallery } from '@/components/catalog/product-image-gallery'
import { htmlToPlainText } from '@/lib/html'

type CatalogProductCardProps = {
  product: Product
  contact: ContactInfo
  catalogSlug: string
  categorySlug: string
}

export function CatalogProductCard({
  product,
  contact,
  catalogSlug,
  categorySlug,
}: CatalogProductCardProps) {
  const whatsappHref = buildProductWhatsAppLink(contact, product.name)
  const href = `/catalog/${catalogSlug}/${categorySlug}/${product.slug}`
  const preview = htmlToPlainText(product.description)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
      <ProductImageGallery product={product} />
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="text-lg font-semibold text-foreground">{product.name}</h3>
        {preview ? (
          <p className="line-clamp-3 text-pretty text-sm leading-relaxed text-muted-foreground">
            {preview}
          </p>
        ) : null}
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
        >
          Read more
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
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
