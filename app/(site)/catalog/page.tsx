import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import { safeGetCatalogCardData, safeGetContactInfo } from '@/lib/supabase/queries'
import { buildWhatsAppLink } from '@/lib/contact'
import { CatalogPageHeader } from '@/components/catalog/catalog-page-header'
import { CatalogCard } from '@/components/catalog/catalog-card'
import { Reveal } from '@/components/reveal'

export const metadata: Metadata = {
  title: 'Catalog',
  description: 'Browse Prodent dental and surgical instrument catalogs by category.',
}

export default async function CatalogPage() {
  const [catalogCards, contact] = await Promise.all([safeGetCatalogCardData(), safeGetContactInfo()])

  return (
    <>
      <Reveal>
        <CatalogPageHeader
          items={[{ label: 'Home', href: '/' }, { label: 'Catalog' }]}
          eyebrow="Explore our range"
          title="Product catalogs"
          description="Browse curated catalogs of dental and surgical supplies, then contact our team for product availability."
          count={`${catalogCards.length} ${catalogCards.length === 1 ? 'catalog' : 'catalogs'}`}
        />
      </Reveal>
      <section aria-label="Catalogs" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        {catalogCards.length > 0 ? (
          <>
          <h2 className="sr-only">Available catalogs</h2>
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
            {catalogCards.map(({ catalog, categoryCount, coverUrl }, i) => (
              <Reveal as="li" key={catalog.id} delay={i * 90} className="h-full">
                <CatalogCard catalog={catalog} index={i} categoryCount={categoryCount} coverUrl={coverUrl} />
              </Reveal>
            ))}
          </ul>
          </>
        ) : (
          <Reveal>
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border bg-card/60 p-10 text-center sm:p-14">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><BookOpen className="size-7" aria-hidden="true" /></span>
              <h2 className="text-xl font-semibold text-foreground">Catalogs are on the way</h2>
              <p className="max-w-md text-muted-foreground">Contact our team on WhatsApp for product information and availability.</p>
              <Link href={buildWhatsAppLink(contact)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Ask on WhatsApp <ArrowRight className="size-4" /></Link>
            </div>
          </Reveal>
        )}
      </section>
    </>
  )
}
