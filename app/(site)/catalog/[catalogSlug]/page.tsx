import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Layers3 } from 'lucide-react'
import { getCatalogBySlug, getCategoriesByCatalogId, getProductsByCatalogId, safeGetContactInfo } from '@/lib/supabase/queries'
import { buildWhatsAppLink } from '@/lib/contact'
import { CatalogPageHeader } from '@/components/catalog/catalog-page-header'
import { CategoryCard } from '@/components/catalog/category-card'
import { DownloadPdfButton } from '@/components/catalog/download-pdf-button'
import { Reveal } from '@/components/reveal'

type PageProps = { params: Promise<{ catalogSlug: string }> }

function trimDescription(value: string): string {
  const text = value.replace(/\s+/g, ' ').trim()
  return text.length > 155 ? `${text.slice(0, 152).trimEnd()}…` : text
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { catalogSlug } = await params
  const catalog = await getCatalogBySlug(catalogSlug).catch(() => null)
  if (!catalog) return { title: 'Catalog' }
  const fallback = `Browse ${catalog.name} dental and surgical supplies from Prodent in Mauritius.`
  return { title: { absolute: `${catalog.name} | Prodent` }, description: trimDescription(catalog.description?.trim() || fallback) }
}

export default async function CatalogCategoriesPage({ params }: PageProps) {
  const { catalogSlug } = await params
  const catalog = await getCatalogBySlug(catalogSlug).catch(() => null)
  if (!catalog) notFound()
  const [categories, products, contact] = await Promise.all([
    getCategoriesByCatalogId(catalog.id).catch(() => []),
    getProductsByCatalogId(catalog.id).catch(() => []),
    safeGetContactInfo(),
  ])
  const byCategory = new Map<string, typeof products>()
  for (const product of products) {
    const list = byCategory.get(product.category_id) ?? []
    list.push(product)
    byCategory.set(product.category_id, list)
  }

  return (
    <>
      <Reveal>
        <CatalogPageHeader
          items={[{ label: 'Home', href: '/' }, { label: 'Catalog', href: '/catalog' }, { label: catalog.name }]}
          eyebrow="Catalog"
          title={catalog.name}
          description={catalog.description?.trim() || 'Browse categories in this catalog and find the products suited to your practice.'}
          count={`${categories.length} ${categories.length === 1 ? 'category' : 'categories'}`}
          action={<DownloadPdfButton href={`/api/pdf/catalog/${catalog.slug}`} />}
        />
      </Reveal>
      <section aria-label="Catalog categories" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        {categories.length > 0 ? (
          <>
          <h2 className="sr-only">Categories in {catalog.name}</h2>
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
            {categories.map((category, i) => {
              const categoryProducts = byCategory.get(category.id) ?? []
              const coverUrl = categoryProducts.find((product) => product.image_url)?.image_url ?? null
              return <Reveal as="li" key={category.id} delay={i * 80} className="h-full"><CategoryCard category={category} catalogSlug={catalog.slug} coverUrl={coverUrl} productCount={categoryProducts.length} /></Reveal>
            })}
          </ul>
          </>
        ) : (
          <Reveal>
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border bg-card/60 p-10 text-center sm:p-14">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Layers3 className="size-7" aria-hidden="true" /></span>
              <h2 className="text-xl font-semibold text-foreground">No categories yet</h2>
              <p className="max-w-md text-muted-foreground">Our team can help you find the right products from this range.</p>
              <Link href={buildWhatsAppLink(contact)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Ask on WhatsApp <ArrowRight className="size-4" /></Link>
            </div>
          </Reveal>
        )}
      </section>
    </>
  )
}
