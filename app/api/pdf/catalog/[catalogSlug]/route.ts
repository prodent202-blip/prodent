import { renderCatalogPdfResponse } from '@/lib/pdf/render-catalog-pdf'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type RouteContext = {
  params: Promise<{ catalogSlug: string }>
}

export async function GET(request: Request, context: RouteContext) {
  const { catalogSlug } = await context.params
  const origin = new URL(request.url).origin
  return renderCatalogPdfResponse({ catalogSlug, origin })
}
