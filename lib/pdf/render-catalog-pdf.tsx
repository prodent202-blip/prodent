import { renderToBuffer } from '@react-pdf/renderer'
import { CatalogPdfDocument, type CatalogPdfCategory } from '@/lib/pdf/catalog-pdf'
import { getCatalogExport } from '@/lib/supabase/queries'
import { getProductCoverUrl } from '@/lib/types/catalog'
import { formatDescription } from '@/lib/format-description'

const PRODUCT_IMAGE_MAX_BYTES = 400_000
const LOGO_MAX_BYTES = 1_500_000
const PRODUCT_IMAGE_WIDTH = 720

function toConstrainedImageUrl(url: string, width: number): string {
  try {
    const parsed = new URL(url)
    if (parsed.pathname.includes('/storage/v1/object/public/')) {
      parsed.pathname = parsed.pathname.replace(
        '/storage/v1/object/public/',
        '/storage/v1/render/image/public/',
      )
      parsed.searchParams.set('width', String(width))
      parsed.searchParams.set('resize', 'contain')
      parsed.searchParams.set('quality', '70')
      return parsed.toString()
    }
  } catch {
    // not a URL — return as-is
  }
  return url
}

async function fetchImageAsDataUri(
  url: string,
  maxBytes: number,
): Promise<string | null> {
  const candidates = [toConstrainedImageUrl(url, PRODUCT_IMAGE_WIDTH), url]
  const seen = new Set<string>()
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const headers: HeadersInit = anonKey ? { apikey: anonKey } : {}

  for (const candidate of candidates) {
    if (seen.has(candidate)) continue
    seen.add(candidate)
    try {
      const res = await fetch(candidate, { headers, cache: 'no-store' })
      if (!res.ok) continue
      const mime = res.headers.get('content-type')?.split(';')[0]?.trim() ?? ''
      if (!mime.startsWith('image/')) continue
      const buffer = Buffer.from(await res.arrayBuffer())
      if (buffer.byteLength > maxBytes) continue
      return `data:${mime};base64,${buffer.toString('base64')}`
    } catch {
      continue
    }
  }
  return null
}

function pdfFilename(catalogSlug: string, categorySlug?: string): string {
  const parts = ['prodent', catalogSlug, categorySlug].filter(
    (part): part is string => Boolean(part),
  )
  return `${parts.join('-')}.pdf`
}

export async function renderCatalogPdfResponse(options: {
  catalogSlug: string
  categorySlug?: string
  origin: string
}): Promise<Response> {
  const data = await getCatalogExport(options.catalogSlug, options.categorySlug)
  if (!data) {
    return new Response('Not found', { status: 404 })
  }

  const coverUrls = [
    ...new Set(
      data.categories.flatMap((category) =>
        category.products
          .map((product) => getProductCoverUrl(product))
          .filter((url): url is string => Boolean(url)),
      ),
    ),
  ]

  const [logoSrc, ...coverResults] = await Promise.all([
    fetchImageAsDataUri(`${options.origin}/prodent-logo.png`, LOGO_MAX_BYTES),
    ...coverUrls.map((url) => fetchImageAsDataUri(url, PRODUCT_IMAGE_MAX_BYTES)),
  ])

  const imageCache = new Map<string, string | null>()
  coverUrls.forEach((url, i) => {
    imageCache.set(url, coverResults[i] ?? null)
  })

  const categories: CatalogPdfCategory[] = data.categories.map((category) => ({
    name: category.name,
    products: category.products.map((product) => {
      const coverUrl = getProductCoverUrl(product)
      return {
        name: product.name,
        description: formatDescription(product.description),
        imageSrc: coverUrl ? (imageCache.get(coverUrl) ?? null) : null,
      }
    }),
  }))

  const generatedAt = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Indian/Mauritius',
  })

  try {
    const buffer = await renderToBuffer(
      <CatalogPdfDocument
        catalogName={data.catalog.name}
        categoryName={options.categorySlug ? data.categories[0]?.name : undefined}
        generatedAt={generatedAt}
        logoSrc={logoSrc}
        categories={categories}
      />,
    )

    const filename = pdfFilename(options.catalogSlug, options.categorySlug)
    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (err) {
    console.error('PDF render failed', err)
    return new Response('Unable to generate PDF', { status: 500 })
  }
}
