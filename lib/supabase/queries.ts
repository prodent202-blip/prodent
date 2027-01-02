import { cache } from 'react'
import {
  CONTACT_SETTING_KEYS,
  DEFAULT_CONTACT_INFO,
  type ContactInfo,
} from '@/lib/contact'
import {
  shapeProduct,
  type Catalog,
  type Category,
  type Product,
  type ProductRow,
} from '@/lib/types/catalog'
import { createClient } from '@/lib/supabase/server'

const PRODUCTS_WITH_IMAGES = '*, product_images(*)'

async function fetchProducts(
  filter: { column: 'category_id' | 'catalog_id'; value: string },
): Promise<Product[]> {
  const supabase = await createClient()
  if (!supabase) return []

  const withImages = await supabase
    .from('products')
    .select(PRODUCTS_WITH_IMAGES)
    .eq(filter.column, filter.value)
    .order('name')

  if (!withImages.error) {
    return ((withImages.data ?? []) as ProductRow[]).map(shapeProduct)
  }

  const fallback = await supabase
    .from('products')
    .select('*')
    .eq(filter.column, filter.value)
    .order('name')

  if (fallback.error) throw fallback.error
  return ((fallback.data ?? []) as ProductRow[]).map((row) =>
    shapeProduct({ ...row, product_images: [] }),
  )
}

export async function getCatalogs(): Promise<Catalog[]> {
  const supabase = await createClient()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('catalogs')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export type CatalogCardData = { catalog: Catalog; categoryCount: number; coverUrl: string | null }

/** Batched public data for the catalog index, avoiding one product request per card. */
export async function safeGetCatalogCardData(): Promise<CatalogCardData[]> {
  const catalogs = await safeGetCatalogs()
  if (!catalogs.length) return []
  try {
    const supabase = await createClient()
    if (!supabase) return catalogs.map((catalog) => ({ catalog, categoryCount: 0, coverUrl: null }))
    const ids = catalogs.map((catalog) => catalog.id)
    const [categoryResult, productResult] = await Promise.all([
      supabase.from('categories').select('catalog_id').in('catalog_id', ids),
      supabase.from('products').select(PRODUCTS_WITH_IMAGES).in('catalog_id', ids).order('name'),
    ])
    if (categoryResult.error || productResult.error) throw categoryResult.error ?? productResult.error
    const counts = new Map<string, number>()
    for (const row of categoryResult.data ?? []) counts.set(row.catalog_id, (counts.get(row.catalog_id) ?? 0) + 1)
    const covers = new Map<string, string>()
    for (const row of (productResult.data ?? []) as ProductRow[]) {
      if (covers.has(row.catalog_id)) continue
      const cover = shapeProduct(row).image_url
      if (cover) covers.set(row.catalog_id, cover)
    }
    return catalogs.map((catalog) => ({ catalog, categoryCount: counts.get(catalog.id) ?? 0, coverUrl: covers.get(catalog.id) ?? null }))
  } catch {
    return catalogs.map((catalog) => ({ catalog, categoryCount: 0, coverUrl: null }))
  }
}

export async function getCatalogBySlug(slug: string): Promise<Catalog | null> {
  const supabase = await createClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('catalogs')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()

  if (error) throw error
  return data
}

export async function getCategoriesByCatalogId(catalogId: string): Promise<Category[]> {
  const supabase = await createClient()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('catalog_id', catalogId)
    .order('name')

  if (error) throw error
  return data ?? []
}

export async function getCategoryBySlug(
  catalogId: string,
  slug: string,
): Promise<Category | null> {
  const supabase = await createClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('catalog_id', catalogId)
    .eq('slug', slug)
    .maybeSingle()

  if (error) throw error
  return data
}

export async function getProductsByCategoryId(categoryId: string): Promise<Product[]> {
  return fetchProducts({ column: 'category_id', value: categoryId })
}

export type ProductPageData = {
  product: Product
  category: Category
  catalog: Catalog
  related: Product[]
}

/** Public product detail data, with all reads using the anon server client. */
export async function getProductPageData(
  catalogSlug: string,
  categorySlug: string,
  productSlug: string,
): Promise<ProductPageData | null> {
  const supabase = await createClient()
  if (!supabase) return null
  try {
    const productResult = await supabase.from('products').select(PRODUCTS_WITH_IMAGES).eq('slug', productSlug).maybeSingle()
    if (productResult.error || !productResult.data) return null
    const product = shapeProduct(productResult.data as ProductRow)
    const [categoryResult, catalogResult, relatedResult] = await Promise.all([
      supabase.from('categories').select('*').eq('id', product.category_id).maybeSingle(),
      supabase.from('catalogs').select('*').eq('id', product.catalog_id).maybeSingle(),
      supabase.from('products').select(PRODUCTS_WITH_IMAGES).eq('category_id', product.category_id).neq('id', product.id).order('created_at', { ascending: false }).limit(4),
    ])
    if (categoryResult.error || catalogResult.error || !categoryResult.data || !catalogResult.data) return null
    const category = categoryResult.data as Category
    const catalog = catalogResult.data as Catalog
    if (catalog.slug !== catalogSlug || category.slug !== categorySlug || category.catalog_id !== catalog.id) return null
    return { product, category, catalog, related: relatedResult.error ? [] : ((relatedResult.data ?? []) as ProductRow[]).map(shapeProduct) }
  } catch {
    return null
  }
}

export async function safeGetProductBySlug(slug: string): Promise<ProductPageData | null> {
  try {
    const supabase = await createClient()
    if (!supabase) return null
    const result = await supabase.from('products').select(PRODUCTS_WITH_IMAGES).eq('slug', slug).maybeSingle()
    if (result.error || !result.data) return null
    const product = shapeProduct(result.data as ProductRow)
    const [category, catalog] = await Promise.all([
      supabase.from('categories').select('*').eq('id', product.category_id).maybeSingle(),
      supabase.from('catalogs').select('*').eq('id', product.catalog_id).maybeSingle(),
    ])
    if (category.error || catalog.error || !category.data || !catalog.data || (category.data as Category).catalog_id !== (catalog.data as Catalog).id) return null
    return { product, category: category.data as Category, catalog: catalog.data as Catalog, related: [] }
  } catch {
    return null
  }
}

export async function getProductsByCatalogId(catalogId: string): Promise<Product[]> {
  return fetchProducts({ column: 'catalog_id', value: catalogId })
}

export type CategoryWithProducts = Category & { products: Product[] }

/** Full catalog (or one category) for PDF export. Returns null if not found. */
export async function getCatalogExport(
  catalogSlug: string,
  categorySlug?: string,
): Promise<{ catalog: Catalog; categories: CategoryWithProducts[] } | null> {
  try {
    const catalog = await getCatalogBySlug(catalogSlug)
    if (!catalog) return null

    if (categorySlug) {
      const category = await getCategoryBySlug(catalog.id, categorySlug)
      if (!category) return null
      const products = await getProductsByCategoryId(category.id).catch(() => [])
      return { catalog, categories: [{ ...category, products }] }
    }

    const categories = await getCategoriesByCatalogId(catalog.id).catch(() => [])
    const products = await getProductsByCatalogId(catalog.id).catch(() => [])
    const productsByCategory = new Map<string, Product[]>()
    for (const product of products) {
      const list = productsByCategory.get(product.category_id) ?? []
      list.push(product)
      productsByCategory.set(product.category_id, list)
    }

    return {
      catalog,
      categories: categories.map((category) => ({
        ...category,
        products: productsByCategory.get(category.id) ?? [],
      })),
    }
  } catch {
    return null
  }
}

export async function getSiteSetting(key: string): Promise<string | null> {
  const supabase = await createClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', key)
    .maybeSingle()

  if (error) throw error
  return data?.value ?? null
}

export async function safeGetCatalogs(): Promise<Catalog[]> {
  try {
    return await getCatalogs()
  } catch {
    return []
  }
}

export type SitemapRecord = { slug: string; created_at?: string | null; updated_at?: string | null }
export type SitemapData = {
  catalogs: (SitemapRecord & { id: string })[]
  categories: (SitemapRecord & { id: string; catalog_id: string })[]
  products: (SitemapRecord & { catalog_id: string; category_id: string })[]
}

/** Minimal batched public read for sitemap URLs; all three tables are read in parallel. */
export async function safeGetSitemapData(): Promise<SitemapData> {
  const empty: SitemapData = { catalogs: [], categories: [], products: [] }
  try {
    const supabase = await createClient()
    if (!supabase) return empty
    const [catalogs, categories, products] = await Promise.all([
      supabase.from('catalogs').select('id, slug, created_at'),
      supabase.from('categories').select('id, catalog_id, slug, created_at'),
      supabase.from('products').select('catalog_id, category_id, slug, created_at'),
    ])
    if (catalogs.error || categories.error || products.error) return empty
    return {
      catalogs: (catalogs.data ?? []) as SitemapData['catalogs'],
      categories: (categories.data ?? []) as SitemapData['categories'],
      products: (products.data ?? []) as SitemapData['products'],
    }
  } catch {
    return empty
  }
}

export async function safeGetSiteSetting(key: string, fallback: string): Promise<string> {
  try {
    const value = await getSiteSetting(key)
    return value ?? fallback
  } catch {
    return fallback
  }
}

export const getContactInfo = cache(async (): Promise<ContactInfo> => {
  const supabase = await createClient()
  if (!supabase) return DEFAULT_CONTACT_INFO

  const keys = Object.values(CONTACT_SETTING_KEYS)
  const { data, error } = await supabase
    .from('site_settings')
    .select('key, value')
    .in('key', keys)

  if (error) throw error

  const settings = new Map((data ?? []).map((row) => [row.key, row.value]))

  return {
    email: settings.get(CONTACT_SETTING_KEYS.email) ?? DEFAULT_CONTACT_INFO.email,
    phone: settings.get(CONTACT_SETTING_KEYS.phone) ?? DEFAULT_CONTACT_INFO.phone,
    location: settings.get(CONTACT_SETTING_KEYS.location) ?? DEFAULT_CONTACT_INFO.location,
    whatsappNumber:
      settings.get(CONTACT_SETTING_KEYS.whatsappNumber) ?? DEFAULT_CONTACT_INFO.whatsappNumber,
    whatsappMessage:
      settings.get(CONTACT_SETTING_KEYS.whatsappMessage) ?? DEFAULT_CONTACT_INFO.whatsappMessage,
  }
})

export async function safeGetContactInfo(): Promise<ContactInfo> {
  try {
    return await getContactInfo()
  } catch {
    return DEFAULT_CONTACT_INFO
  }
}
