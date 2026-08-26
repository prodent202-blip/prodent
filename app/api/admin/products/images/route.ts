import { NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/auth/require-admin'
import {
  addProductImage,
  deleteProductImage,
  getAdminProductById,
  reorderProductImages,
} from '@/lib/supabase/admin-queries'

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { product_id, image_url } = await request.json()
  if (!product_id || typeof image_url !== 'string' || !image_url.trim()) {
    return NextResponse.json(
      { error: 'product_id and image_url are required' },
      { status: 400 },
    )
  }

  try {
    const image = await addProductImage(product_id, image_url.trim())
    return NextResponse.json(image)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to add image'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { product_id, ordered_ids } = await request.json()
  if (!product_id || !Array.isArray(ordered_ids) || ordered_ids.length === 0) {
    return NextResponse.json(
      { error: 'product_id and ordered_ids are required' },
      { status: 400 },
    )
  }

  if (!ordered_ids.every((id: unknown) => typeof id === 'string')) {
    return NextResponse.json({ error: 'ordered_ids must be strings' }, { status: 400 })
  }

  try {
    await reorderProductImages(product_id, ordered_ids)
    const product = await getAdminProductById(product_id)
    return NextResponse.json(product)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to reorder images'
    const status = message.includes('ordered_ids') ? 400 : 500
    return NextResponse.json({ error: message }, { status })
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await request.json()
  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

  try {
    await deleteProductImage(id)
    return NextResponse.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete image'
    const status = message === 'Image not found' ? 404 : 500
    return NextResponse.json({ error: message }, { status })
  }
}
