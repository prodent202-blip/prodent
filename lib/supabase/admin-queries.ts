import { createAdminClient } from '@/lib/supabase/admin'
import { CONTACT_SETTING_KEYS, DEFAULT_CONTACT_INFO } from '@/lib/contact'
import {
  shapeProduct,
  type Catalog,
  type Category,
  type ProductImage,
  type ProductRow,
  type ProductWithRelations,
} from '@/lib/types/catalog'

const PRODUCTS_WITH_RELATIONS =
  '*, category:categories(id, name, slug), catalog:catalogs(id, name, slug), product_images(*)'

const PRODUCTS_WITH_RELATIONS_FALLBACK =
  '*, category:categories(id, name, slug), catalog:catalogs(id, name, slug)'

type ProductAdminRow = ProductRow & {
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null
  catalog?: Pick<Catalog, 'id' | 'name' | 'slug'> | null
}

function shapeAdminProduct(row: ProductAdminRow): ProductWithRelations {
  const { category, catalog, ...product } = row
  return {
    ...shapeProduct(product),
    category: category ?? undefined,
    catalog: catalog ?? undefined,
  }
}

export async function getAllCategories(): Promise<(Category & { catalog: Catalog })[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*, catalog:catalogs(*)')
    .order('name')

  if (error) throw error
  return (data ?? []) as (Category & { catalog: Catalog })[]
}

export async function getAllProducts(): Promise<ProductWithRelations[]> {
  const supabase = createAdminClient()
  const withImages = await supabase
    .from('products')
    .select(PRODUCTS_WITH_RELATIONS)
    .order('created_at', { ascending: false })

  if (!withImages.error) {
    return ((withImages.data ?? []) as ProductAdminRow[]).map(shapeAdminProduct)
  }

  const fallback = await supabase
    .from('products')
    .select(PRODUCTS_WITH_RELATIONS_FALLBACK)
    .order('created_at', { ascending: false })
  if (fallback.error) throw fallback.error
  return ((fallback.data ?? []) as ProductAdminRow[]).map((row) =>
    shapeAdminProduct({ ...row, product_images: [] }),
  )
}

export async function getAdminProductById(id: string): Promise<ProductWithRelations | null> {
  const supabase = createAdminClient()
  const withImages = await supabase
    .from('products')
    .select(PRODUCTS_WITH_RELATIONS)
    .eq('id', id)
    .maybeSingle()

  if (!withImages.error) {
    if (!withImages.data) return null
    return shapeAdminProduct(withImages.data as ProductAdminRow)
  }

  const fallback = await supabase
    .from('products')
    .select(PRODUCTS_WITH_RELATIONS_FALLBACK)
    .eq('id', id)
    .maybeSingle()
  if (fallback.error) throw fallback.error
  if (!fallback.data) return null
  return shapeAdminProduct({
    ...(fallback.data as ProductAdminRow),
    product_images: [],
  })
}

export async function getAllCatalogsAdmin(): Promise<Catalog[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('catalogs')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getAllSiteSettings(): Promise<{ key: string; value: string }[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase.from('site_settings').select('*')

  if (error) throw error
  return data ?? []
}

export type AdminDashboardStats = {
  catalogs: number | null
  categories: number | null
  products: number | null
  contactEmail: string
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  try {
    const supabase = createAdminClient()
    const [catalogs, categories, products, emailRow] = await Promise.all([
      supabase.from('catalogs').select('*', { count: 'exact', head: true }),
      supabase.from('categories').select('*', { count: 'exact', head: true }),
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('site_settings').select('value').eq('key', CONTACT_SETTING_KEYS.email).maybeSingle(),
    ])

    return {
      catalogs: catalogs.error ? null : (catalogs.count ?? 0),
      categories: categories.error ? null : (categories.count ?? 0),
      products: products.error ? null : (products.count ?? 0),
      contactEmail: emailRow.data?.value?.trim() || DEFAULT_CONTACT_INFO.email,
    }
  } catch {
    return {
      catalogs: null,
      categories: null,
      products: null,
      contactEmail: DEFAULT_CONTACT_INFO.email,
    }
  }
}

export async function replaceProductImages(productId: string, urls: string[]): Promise<void> {
  const supabase = createAdminClient()
  const { error: deleteError } = await supabase
    .from('product_images')
    .delete()
    .eq('product_id', productId)
  if (deleteError) throw deleteError

  if (urls.length > 0) {
    const { error: insertError } = await supabase.from('product_images').insert(
      urls.map((image_url, sort_order) => ({
        product_id: productId,
        image_url,
        sort_order,
      })),
    )
    if (insertError) throw insertError
  }

  const { error: coverError } = await supabase
    .from('products')
    .update({ image_url: urls[0] ?? null })
    .eq('id', productId)
  if (coverError) throw coverError
}

export async function addProductImage(
  productId: string,
  imageUrl: string,
): Promise<ProductImage> {
  const supabase = createAdminClient()
  const { data: existing, error: existingError } = await supabase
    .from('product_images')
    .select('sort_order')
    .eq('product_id', productId)
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (existingError) throw existingError

  const sort_order = (existing?.sort_order ?? -1) + 1
  const { data, error } = await supabase
    .from('product_images')
    .insert({ product_id: productId, image_url: imageUrl, sort_order })
    .select()
    .single()
  if (error) throw error

  if (sort_order === 0) {
    const { error: coverError } = await supabase
      .from('products')
      .update({ image_url: imageUrl })
      .eq('id', productId)
    if (coverError) throw coverError
  }

  return data as ProductImage
}

export async function deleteProductImage(id: string): Promise<void> {
  const supabase = createAdminClient()
  const { data: row, error: fetchError } = await supabase
    .from('product_images')
    .select('id, product_id')
    .eq('id', id)
    .maybeSingle()
  if (fetchError) throw fetchError
  if (!row) throw new Error('Image not found')

  const { error: deleteError } = await supabase.from('product_images').delete().eq('id', id)
  if (deleteError) throw deleteError

  await compactAndSyncCover(row.product_id)
}

export async function reorderProductImages(
  productId: string,
  orderedIds: string[],
): Promise<void> {
  const supabase = createAdminClient()
  const { data: existing, error } = await supabase
    .from('product_images')
    .select('id')
    .eq('product_id', productId)
  if (error) throw error

  const existingIds = new Set((existing ?? []).map((r) => r.id))
  if (
    orderedIds.length !== existingIds.size ||
    orderedIds.some((id) => !existingIds.has(id))
  ) {
    throw new Error('ordered_ids must include every image for this product exactly once')
  }

  for (let i = 0; i < orderedIds.length; i++) {
    const { error: updateError } = await supabase
      .from('product_images')
      .update({ sort_order: i })
      .eq('id', orderedIds[i])
      .eq('product_id', productId)
    if (updateError) throw updateError
  }

  await syncProductCover(productId)
}

async function compactAndSyncCover(productId: string): Promise<void> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('product_images')
    .select('id')
    .eq('product_id', productId)
    .order('sort_order', { ascending: true })
  if (error) throw error

  const rows = data ?? []
  for (let i = 0; i < rows.length; i++) {
    const { error: updateError } = await supabase
      .from('product_images')
      .update({ sort_order: i })
      .eq('id', rows[i].id)
    if (updateError) throw updateError
  }

  await syncProductCover(productId)
}

async function syncProductCover(productId: string): Promise<void> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('product_images')
    .select('image_url')
    .eq('product_id', productId)
    .order('sort_order', { ascending: true })
    .limit(1)
    .maybeSingle()
  if (error) throw error

  const { error: coverError } = await supabase
    .from('products')
    .update({ image_url: data?.image_url ?? null })
    .eq('id', productId)
  if (coverError) throw coverError
}
