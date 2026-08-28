export type Catalog = {
  id: string
  name: string
  slug: string
  description: string | null
  created_at: string
}

export type Category = {
  id: string
  catalog_id: string
  name: string
  slug: string
  created_at: string
}

export type ProductImage = {
  id: string
  product_id: string
  image_url: string
  sort_order: number
  created_at: string
}

export type Product = {
  id: string
  catalog_id: string
  category_id: string
  name: string
  slug: string
  description: string | null
  /** Cover image: lowest sort_order in `images`, else the legacy column. */
  image_url: string | null
  images: ProductImage[]
  created_at: string
}

/** Raw `products` row as returned by Supabase, including optional nested images. */
export type ProductRow = {
  id: string
  catalog_id: string
  category_id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  created_at: string
  product_images?: ProductImage[] | null
}

export function shapeProduct(row: ProductRow): Product {
  const images = [...(row.product_images ?? [])].sort((a, b) => {
    if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order
    return a.created_at.localeCompare(b.created_at)
  })

  return {
    id: row.id,
    catalog_id: row.catalog_id,
    category_id: row.category_id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    created_at: row.created_at,
    images,
    image_url: images[0]?.image_url ?? row.image_url ?? null,
  }
}

export function getProductCoverUrl(
  product: Pick<Product, 'image_url' | 'images'>,
): string | null {
  return product.images?.[0]?.image_url ?? product.image_url ?? null
}

export function getProductImageUrls(product: Product): string[] {
  if (product.images?.length) {
    return product.images.map((img) => img.image_url)
  }
  return product.image_url ? [product.image_url] : []
}

export type SiteSetting = {
  key: string
  value: string
}

export type CatalogWithCounts = Catalog & {
  category_count?: number
  product_count?: number
}

export type CategoryWithCatalog = Category & {
  catalog?: Pick<Catalog, 'id' | 'name' | 'slug'>
}

export type ProductWithRelations = Product & {
  category?: Pick<Category, 'id' | 'name' | 'slug'>
  catalog?: Pick<Catalog, 'id' | 'name' | 'slug'>
}

export const DEFAULT_MAP_EMBED_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14958.0!2d57.5806!3d-20.0134!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x217c6f0e0e0e0e0e%3A0x0!2sGrand%20Baie%2C%20Mauritius!5e0!3m2!1sen!2s!4v1700000000000!5m2!1sen!2s'
