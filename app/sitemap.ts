import type { MetadataRoute } from 'next'
import { productHref } from '@/lib/catalog-links'
import { safeGetSitemapData } from '@/lib/supabase/queries'
import { absoluteUrl } from '@/lib/site-url'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ['/', '/catalog', '/about', '/contact', '/faq']
  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({ url: absoluteUrl(path) }))

  const data = await safeGetSitemapData()
  const catalogsById = new Map(data.catalogs.map((catalog) => [catalog.id, catalog]))
  const categoriesById = new Map(data.categories.map((category) => [category.id, category]))
  const dynamicEntries: MetadataRoute.Sitemap = []

  for (const catalog of data.catalogs) {
    dynamicEntries.push({ url: absoluteUrl(`/catalog/${encodeURIComponent(catalog.slug)}`), ...(catalog.updated_at || catalog.created_at ? { lastModified: catalog.updated_at || catalog.created_at! } : {}) })
  }
  for (const category of data.categories) {
    const catalog = catalogsById.get(category.catalog_id)
    if (!catalog) continue
    dynamicEntries.push({ url: absoluteUrl(`/catalog/${encodeURIComponent(catalog.slug)}/${encodeURIComponent(category.slug)}`), ...(category.updated_at || category.created_at ? { lastModified: category.updated_at || category.created_at! } : {}) })
  }
  for (const product of data.products) {
    const catalog = catalogsById.get(product.catalog_id)
    const category = categoriesById.get(product.category_id)
    if (!catalog || !category || category.catalog_id !== catalog.id) continue
    dynamicEntries.push({ url: absoluteUrl(productHref(catalog.slug, category.slug, product.slug)), ...(product.updated_at || product.created_at ? { lastModified: product.updated_at || product.created_at! } : {}) })
  }

  return [...staticEntries, ...dynamicEntries]
}
