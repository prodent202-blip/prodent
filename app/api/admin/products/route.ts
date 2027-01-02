import { NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/auth/require-admin'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  getAdminProductById,
  getAllProducts,
  replaceProductImages,
} from '@/lib/supabase/admin-queries'
import { slugify } from '@/lib/slugify'
import { readJsonObject, UUID_PATTERN, validText } from '@/lib/admin-input'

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

export async function GET() {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const data = await getAllProducts()
    return NextResponse.json(data)
  } catch (err) {
    console.error('Product list failed', err)
    return NextResponse.json({ error: 'Request failed' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await readJsonObject(request)
  if (!body || Object.keys(body).some((key) => !['name', 'description', 'catalog_id', 'category_id', 'image_urls', 'image_url'].includes(key))) return NextResponse.json({ error: 'Invalid product' }, { status: 400 })
  if ((body.image_url !== undefined && body.image_url !== null && typeof body.image_url !== 'string') || (body.image_urls !== undefined && (!Array.isArray(body.image_urls) || !body.image_urls.every((url) => typeof url === 'string')))) return NextResponse.json({ error: 'Invalid images' }, { status: 400 })
  const { name, description, catalog_id, category_id } = body
  if (!validText(name, 200, true) || (description !== undefined && description !== null && !validText(description, 20000)) || typeof catalog_id !== 'string' || !UUID_PATTERN.test(catalog_id) || typeof category_id !== 'string' || !UUID_PATTERN.test(category_id)) {
    return NextResponse.json(
      { error: 'Name, catalog, and category are required' },
      { status: 400 },
    )
  }

  const imageUrls = parseImageUrls(body) ?? []
  if (imageUrls.length > 20 || (body.image_urls !== undefined && (!Array.isArray(body.image_urls) || body.image_urls.length !== imageUrls.length || imageUrls.some((url) => url.length > 2000)))) return NextResponse.json({ error: 'Invalid images' }, { status: 400 })
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('products')
    .insert({
      name: name.trim(),
      slug: slugify(name),
      description: description?.trim() || null,
      catalog_id,
      category_id,
      image_url: imageUrls[0] ?? null,
    })
    .select()
    .single()

  if (error) { console.error('Product create failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }

  try {
    if (imageUrls.length > 0) {
      await replaceProductImages(data.id, imageUrls)
    }
    const product = await getAdminProductById(data.id)
    return NextResponse.json(product ?? data)
  } catch (err) {
    console.error('Product image save failed', err)
    return NextResponse.json({ error: 'Request failed' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await readJsonObject(request)
  if (!body || Object.keys(body).some((key) => !['id', 'name', 'description', 'catalog_id', 'category_id', 'image_urls', 'image_url'].includes(key))) return NextResponse.json({ error: 'Invalid product' }, { status: 400 })
  if ((body.image_url !== undefined && body.image_url !== null && typeof body.image_url !== 'string') || (body.image_urls !== undefined && (!Array.isArray(body.image_urls) || !body.image_urls.every((url) => typeof url === 'string')))) return NextResponse.json({ error: 'Invalid images' }, { status: 400 })
  const { id, name, description, catalog_id, category_id } = body
  if (typeof id !== 'string' || !UUID_PATTERN.test(id) || !validText(name, 200, true) || (description !== undefined && description !== null && !validText(description, 20000)) || typeof catalog_id !== 'string' || !UUID_PATTERN.test(catalog_id) || typeof category_id !== 'string' || !UUID_PATTERN.test(category_id)) {
    return NextResponse.json(
      { error: 'ID, name, catalog, and category are required' },
      { status: 400 },
    )
  }

  const imageUrls = parseImageUrls(body)
  if (imageUrls && (imageUrls.length > 20 || imageUrls.some((url) => url.length > 2000) || (body.image_urls !== undefined && (!Array.isArray(body.image_urls) || body.image_urls.length !== imageUrls.length)))) return NextResponse.json({ error: 'Invalid images' }, { status: 400 })
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('products')
    .update({
      name: name.trim(),
      slug: slugify(name),
      description: description?.trim() || null,
      catalog_id,
      category_id,
      ...(imageUrls ? { image_url: imageUrls[0] ?? null } : {}),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) { console.error('Product update failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }

  try {
    if (imageUrls) {
      await replaceProductImages(id, imageUrls)
    }
    const product = await getAdminProductById(id)
    return NextResponse.json(product ?? data)
  } catch (err) {
    console.error('Product image save failed', err)
    return NextResponse.json({ error: 'Request failed' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await readJsonObject(request)
  const id = body?.id
  if (!body || Object.keys(body).some((key) => key !== 'id') || typeof id !== 'string' || !UUID_PATTERN.test(id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })

  const supabase = createAdminClient()
  const { error } = await supabase.from('products').delete().eq('id', id)

  if (error) { console.error('Product delete failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
  return NextResponse.json({ success: true })
}
