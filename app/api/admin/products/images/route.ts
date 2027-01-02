import { NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/auth/require-admin'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  addProductImage,
  getAdminProductById,
  reorderProductImages,
} from '@/lib/supabase/admin-queries'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function belongsToImageBucket(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!projectUrl) return false
  try {
    const expected = new URL(projectUrl)
    const candidate = new URL(value)
    return candidate.origin === expected.origin && candidate.pathname.startsWith('/storage/v1/object/public/product-images/') && !candidate.username && !candidate.password
  } catch { return false }
}

async function body(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value: unknown = await request.json()
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null
  } catch { return null }
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const value = await body(request)
  const { product_id, image_url } = value ?? {}
  if (typeof product_id !== 'string' || !UUID.test(product_id) || !belongsToImageBucket(image_url)) return NextResponse.json({ error: 'Invalid image request' }, { status: 400 })
  try { return NextResponse.json(await addProductImage(product_id, image_url)) }
  catch (error) { console.error('Product image add failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
}

export async function PUT(request: Request) {
  if (!(await requireAdminSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const value = await body(request)
  const { product_id, ordered_ids } = value ?? {}
  if (typeof product_id !== 'string' || !UUID.test(product_id) || !Array.isArray(ordered_ids) || !ordered_ids.every((id) => typeof id === 'string' && UUID.test(id))) return NextResponse.json({ error: 'Invalid image order' }, { status: 400 })
  try {
    await reorderProductImages(product_id, ordered_ids)
    return NextResponse.json(await getAdminProductById(product_id))
  } catch (error) { console.error('Product image reorder failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
}

export async function DELETE(request: Request) {
  if (!(await requireAdminSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const value = await body(request)
  const id = value?.id
  if (typeof id !== 'string' || !UUID.test(id)) return NextResponse.json({ error: 'Invalid image id' }, { status: 400 })
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase.from('product_images').select('image_url').eq('id', id).maybeSingle()
    if (error || !data || !belongsToImageBucket(data.image_url)) return NextResponse.json({ error: 'Image not found' }, { status: 404 })
    const { deleteProductImage } = await import('@/lib/supabase/admin-queries')
    await deleteProductImage(id)
    return NextResponse.json({ success: true })
  } catch (error) { console.error('Product image delete failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
}
