import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  getCatalogBySlug,
  getCategoryBySlug,
  getProductBySlug,
  getRelatedProducts,
  safeGetContactInfo,
} from '@/lib/supabase/queries'
import { getProductSpecs } from '@/lib/types/catalog'
import { CatalogBreadcrumb } from '@/components/catalog/breadcrumb'
import { ProductImageGallery } from '@/components/catalog/product-image-gallery'
import { ProductBadgeRow } from '@/components/catalog/product-badge-row'
import { ProductEnquiryBlock } from '@/components/catalog/product-enquiry-block'
import { ProductDescriptionExpandable } from '@/components/catalog/product-description-expandable'
import { ProductSpecTable } from '@/components/catalog/product-spec-table'
import { PdpBrandCards } from '@/components/catalog/pdp-brand-cards'
import { RelatedProducts } from '@/components/catalog/related-products'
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

  const [contact, related] = await Promise.all([
    safeGetContactInfo(),
    getRelatedProducts({
      productId: product.id,
      categoryId: category.id,
      catalogId: catalog.id,
      categorySlug: category.slug,
      categoryName: category.name,
      limit: 4,
    }).catch(() => []),
  ])

  const specs = getProductSpecs(product)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <CatalogBreadcrumb
        variant="plain"
        items={[
          { label: 'Home', href: '/' },
          { label: 'Catalog', href: '/catalog' },
          { label: catalog.name, href: `/catalog/${catalog.slug}` },
          { label: category.name, href: `/catalog/${catalog.slug}/${category.slug}` },
          { label: product.name },
        ]}
      />

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="w-full lg:sticky lg:top-32 lg:col-span-4">
          <ProductImageGallery product={product} size="detail" priority />
        </div>

        <Reveal className="lg:col-span-8">
          <ProductBadgeRow product={product} />
          <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {product.name}
          </h1>
          <ProductDescriptionExpandable html={product.description} />
          <ProductEnquiryBlock productName={product.name} />
        </Reveal>
      </div>

      {specs.length > 0 ? (
        <div className="mt-12 grid grid-cols-1 items-stretch gap-4 lg:mt-16 lg:grid-cols-2 lg:gap-6">
          <ProductSpecTable specs={specs} />
          <PdpBrandCards stacked />
        </div>
      ) : (
        <div className="mt-12 lg:mt-16">
          <PdpBrandCards stacked={false} />
        </div>
      )}

      {related.length >= 2 ? (
        <div className="mt-12 lg:mt-16">
          <RelatedProducts products={related} catalogSlug={catalog.slug} contact={contact} />
        </div>
      ) : null}
    </div>
  )
}
