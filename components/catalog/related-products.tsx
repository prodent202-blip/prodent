import Image from 'next/image'
import Link from 'next/link'
import { getProductCoverUrl } from '@/lib/types/catalog'
import type { RelatedProduct } from '@/lib/supabase/queries'
import { buildProductWhatsAppLink, type ContactInfo } from '@/lib/contact'
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon'
import { pdpCardClass } from '@/components/catalog/pdp-card'

type RelatedProductsProps = {
  products: RelatedProduct[]
  catalogSlug: string
  contact: ContactInfo
}

export function RelatedProducts({
  products,
  catalogSlug,
  contact,
}: RelatedProductsProps) {
  if (products.length < 2) return null

  return (
    <section>
      <h2 className="font-heading text-lg font-bold tracking-tight text-foreground sm:text-xl">
        You may also like
      </h2>
      <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map((product) => {
          const href = `/catalog/${catalogSlug}/${product.categorySlug}/${product.slug}`
          const cover = getProductCoverUrl(product) ?? '/placeholder.svg'
          const whatsapp = buildProductWhatsAppLink(contact, product.name)
          return (
            <li key={product.id}>
              <article className={`${pdpCardClass} overflow-hidden`}>
                <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-secondary">
                  <Image
                    src={cover}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover"
                  />
                </Link>
                <div className="flex items-start justify-between gap-2 p-4">
                  <div className="min-w-0">
                    <Link
                      href={href}
                      className="line-clamp-2 font-heading text-sm font-semibold text-foreground hover:text-primary"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">{product.categoryName}</p>
                  </div>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Enquire about ${product.name} on WhatsApp`}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white transition-colors hover:bg-[#20bd5a]"
                  >
                    <WhatsAppIcon className="size-4" />
                  </a>
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
