import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  getCatalogBySlug,
  getCategoryBySlug,
  getProductBySlug,
} from '@/lib/supabase/queries'
import { CatalogBreadcrumb } from '@/components/catalog/breadcrumb'
import { ProductImageGallery } from '@/components/catalog/product-image-gallery'
import { ProductDescription } from '@/components/catalog/product-description'
import { WhatsAppButton } from '@/components/whatsapp-button'
import { Reveal } from '@/components/reveal'
import { htmlToPlainText } from '@/lib/html'

type PageProps = {
  params: Promise<{ catalogSlug: string; categorySlug: string; productSlug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { catalogSlug, categorySlug, productSlug } = await params
  const catalog = await getCatalogBySlug(catalogSlug).catch(() => null)
  if (!catalog) return { title: 'Product' }

  const category = await getCategoryBySlug(catalog.id, categorySlug).catch(() => null)
  if (!category) return { title: 'Product' }

  const product = await getProductBySlug(category.id, productSlug).catch(() => null)
  if (!product) return { title: 'Product' }

  const plain = htmlToPlainText(product.description)
  return {
    title: `${product.name} — ${category.name}`,
    description: plain || undefined,
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { catalogSlug, categorySlug, productSlug } = await params
  const catalog = await getCatalogBySlug(catalogSlug).catch(() => null)
  if (!catalog) notFound()

  const category = await getCategoryBySlug(catalog.id, categorySlug).catch(() => null)
  if (!category) notFound()

  const product = await getProductBySlug(category.id, productSlug).catch(() => null)
  if (!product) notFound()

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <Reveal>
        <CatalogBreadcrumb
          items={[
            { label: 'Catalog', href: '/catalog' },
            { label: catalog.name, href: `/catalog/${catalog.slug}` },
            { label: category.name, href: `/catalog/${catalog.slug}/${category.slug}` },
            { label: product.name },
          ]}
          className="mb-8"
        />
      </Reveal>

      <Reveal delay={60}>
        <div className="-mx-4 overflow-hidden bg-card sm:mx-auto sm:max-w-2xl sm:rounded-3xl sm:border sm:border-border sm:shadow-sm">
          <ProductImageGallery product={product} size="detail" priority />
        </div>
      </Reveal>

      <Reveal delay={120}>
        <div className="mx-auto mt-10 flex max-w-2xl flex-col items-start gap-6 sm:mt-12">
          <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {product.name}
          </h1>
          <WhatsAppButton
            size="lg"
            label="Enquire on WhatsApp"
            message={`Hello Prodent, I'd like to enquire about: ${product.name}`}
          />
          <ProductDescription html={product.description} />
        </div>
      </Reveal>
    </div>
  )
}
