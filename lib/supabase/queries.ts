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

export async function getProductsByCatalogId(catalogId: string): Promise<Product[]> {
  return fetchProducts({ column: 'catalog_id', value: catalogId })
}

export async function getProductBySlug(
  categoryId: string,
  slug: string,
): Promise<Product | null> {
  const supabase = await createClient()
  if (!supabase) return null

  const withImages = await supabase
    .from('products')
    .select(PRODUCTS_WITH_IMAGES)
    .eq('category_id', categoryId)
    .eq('slug', slug)
    .maybeSingle()

  if (!withImages.error) {
    return withImages.data ? shapeProduct(withImages.data as ProductRow) : null
  }

  const fallback = await supabase
    .from('products')
    .select('*')
    .eq('category_id', categoryId)
    .eq('slug', slug)
    .maybeSingle()

  if (fallback.error) throw fallback.error
  if (!fallback.data) return null
  return shapeProduct({ ...(fallback.data as ProductRow), product_images: [] })
}

export type RelatedProduct = Product & { categorySlug: string; categoryName: string }

export async function getRelatedProducts(options: {
  productId: string
  categoryId: string
  catalogId: string
  categorySlug: string
  categoryName: string
  limit?: number
}): Promise<RelatedProduct[]> {
  const limit = options.limit ?? 4
  const seen = new Set<string>([options.productId])
  const related: RelatedProduct[] = []

  const inCategory = (await getProductsByCategoryId(options.categoryId).catch(() => [])).filter(
    (p) => p.id !== options.productId,
  )

  for (const product of inCategory) {
    if (related.length >= limit) break
    related.push({
      ...product,
      categorySlug: options.categorySlug,
      categoryName: options.categoryName,
    })
    seen.add(product.id)
  }

  if (related.length < limit) {
    const inCatalog = (await getProductsByCatalogId(options.catalogId).catch(() => [])).filter(
      (p) => !seen.has(p.id),
    )
    const categories = await getCategoriesByCatalogId(options.catalogId).catch(() => [])
    const byId = new Map(categories.map((c) => [c.id, c]))

    for (const product of inCatalog) {
      if (related.length >= limit) break
      const category = byId.get(product.category_id)
      if (!category) continue
      related.push({
        ...product,
        categorySlug: category.slug,
        categoryName: category.name,
      })
      seen.add(product.id)
    }
  }

  return related.length >= 2 ? related : []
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
