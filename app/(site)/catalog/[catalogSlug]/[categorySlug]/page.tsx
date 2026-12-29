import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, PackageOpen } from 'lucide-react'
import { notFound } from 'next/navigation'
import {
  getCatalogBySlug,
  getCategoryBySlug,
  getProductsByCategoryId,
  safeGetContactInfo,
} from '@/lib/supabase/queries'
import { buildWhatsAppLink } from '@/lib/contact'
import { CatalogPageHeader } from '@/components/catalog/catalog-page-header'
import { ProductGrid } from '@/components/catalog/product-grid'
import { DownloadPdfButton } from '@/components/catalog/download-pdf-button'
import { Reveal } from '@/components/reveal'

type PageProps = { params: Promise<{ catalogSlug: string; categorySlug: string }> }

function introText(category: { name: string; description?: string | null }, catalogName: string, count: number): string {
  return category.description?.trim() || `${count} ${count === 1 ? 'product' : 'products'} in ${category.name}, part of the ${catalogName} range. Enquire on WhatsApp for availability and pricing.`
}

function trimDescription(value: string): string {
  const text = value.replace(/\s+/g, ' ').trim()
  return text.length > 155 ? `${text.slice(0, 152).trimEnd()}…` : text
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { catalogSlug, categorySlug } = await params
  const catalog = await getCatalogBySlug(catalogSlug).catch(() => null)
  if (!catalog) return { title: 'Products' }
  const category = await getCategoryBySlug(catalog.id, categorySlug).catch(() => null)
  if (!category) return { title: 'Products' }
  const products = await getProductsByCategoryId(category.id).catch(() => [])
  const description = introText(category, catalog.name, products.length)
  return { title: { absolute: `${category.name} - ${catalog.name} | Prodent` }, description: trimDescription(description) }
}

export default async function CategoryProductsPage({ params }: PageProps) {
  const { catalogSlug, categorySlug } = await params
  const catalog = await getCatalogBySlug(catalogSlug).catch(() => null)
  if (!catalog) notFound()
  const category = await getCategoryBySlug(catalog.id, categorySlug).catch(() => null)
  if (!category) notFound()

  const [products, contact] = await Promise.all([
    getProductsByCategoryId(category.id).catch(() => []),
    safeGetContactInfo(),
  ])
  const description = introText(category, catalog.name, products.length)

  return (
    <>
      <Reveal>
        <CatalogPageHeader
          items={[{ label: 'Home', href: '/' }, { label: 'Catalog', href: '/catalog' }, { label: catalog.name, href: `/catalog/${catalog.slug}` }, { label: category.name }]}
          eyebrow="Product category"
          title={category.name}
          description={description}
          count={`${products.length} ${products.length === 1 ? 'product' : 'products'}`}
          action={<DownloadPdfButton href={`/api/pdf/catalog/${catalog.slug}/${category.slug}`} />}
        />
      </Reveal>
      <section aria-label={`${category.name} products`} className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        {products.length ? <ProductGrid products={products} contact={contact} showSearch={products.length > 8} catalogSlug={catalog.slug} categorySlug={category.slug} /> : (
          <Reveal>
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border bg-card/60 p-10 text-center sm:p-14">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><PackageOpen className="size-7" aria-hidden="true" /></span>
              <h2 className="text-xl font-semibold text-foreground">No products in this category yet</h2>
              <p className="max-w-md text-muted-foreground">Ask our team about this range and we’ll help you find what you need.</p>
              <Link href={buildWhatsAppLink(contact)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Ask on WhatsApp <ArrowRight className="size-4" /></Link>
            </div>
          </Reveal>
        )}
      </section>
    </>
  )
}
