export function productHref(catalogSlug: string, categorySlug: string, productSlug: string): string {
  return `/catalog/${encodeURIComponent(catalogSlug)}/${encodeURIComponent(categorySlug)}/${encodeURIComponent(productSlug)}`
}
