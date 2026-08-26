import { renderCatalogPdfResponse } from '@/lib/pdf/render-catalog-pdf'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type RouteContext = {
  params: Promise<{ catalogSlug: string; categorySlug: string }>
}

export async function GET(request: Request, context: RouteContext) {
  const { catalogSlug, categorySlug } = await context.params
  const origin = new URL(request.url).origin
  return renderCatalogPdfResponse({ catalogSlug, categorySlug, origin })
}
