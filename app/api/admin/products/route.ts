import { NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/auth/require-admin'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  getAdminProductById,
  getAllProducts,
  replaceProductImages,
} from '@/lib/supabase/admin-queries'
import { slugify } from '@/lib/slugify'
import { sanitizeProductHtml } from '@/lib/html'

function parseImageUrls(body: {
  image_urls?: unknown
  image_url?: unknown
}): string[] | undefined {
  if (Array.isArray(body.image_urls)) {
    return body.image_urls.filter(
      (url): url is string => typeof url === 'string' && url.trim().length > 0,
    )
  }
  if (typeof body.image_url === 'string' && body.image_url.trim()) {
    return [body.image_url.trim()]
  }
  if (body.image_url === null) return []
  return undefined
}

function parseDescription(value: unknown): string | null {
  if (typeof value !== 'string') return null
  return sanitizeProductHtml(value)
}

export async function GET() {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const data = await getAllProducts()
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load products'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { name, description, catalog_id, category_id } = body
  if (!name?.trim() || !catalog_id || !category_id) {
    return NextResponse.json(
      { error: 'Name, catalog, and category are required' },
      { status: 400 },
    )
  }

  const imageUrls = parseImageUrls(body) ?? []
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('products')
    .insert({
      name: name.trim(),
      slug: slugify(name),
      description: parseDescription(description),
      catalog_id,
      category_id,
      image_url: imageUrls[0] ?? null,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  try {
    if (imageUrls.length > 0) {
      await replaceProductImages(data.id, imageUrls)
    }
    const product = await getAdminProductById(data.id)
    return NextResponse.json(product ?? data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save images'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { id, name, description, catalog_id, category_id } = body
  if (!id || !name?.trim() || !catalog_id || !category_id) {
    return NextResponse.json(
      { error: 'ID, name, catalog, and category are required' },
      { status: 400 },
    )
  }

  const imageUrls = parseImageUrls(body)
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('products')
    .update({
      name: name.trim(),
      slug: slugify(name),
      description: parseDescription(description),
      catalog_id,
      category_id,
      ...(imageUrls ? { image_url: imageUrls[0] ?? null } : {}),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  try {
    if (imageUrls) {
      await replaceProductImages(id, imageUrls)
    }
    const product = await getAdminProductById(id)
    return NextResponse.json(product ?? data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save images'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await request.json()
  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

  const supabase = createAdminClient()
  const { error } = await supabase.from('products').delete().eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
