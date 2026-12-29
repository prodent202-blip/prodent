import { notFound, redirect } from 'next/navigation'
import { safeGetProductBySlug } from '@/lib/supabase/queries'
import { productHref } from '@/lib/catalog-links'

export default async function LegacyProductRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const data = await safeGetProductBySlug(slug)
  if (!data) notFound()
  redirect(productHref(data.catalog.slug, data.category.slug, data.product.slug))
}
