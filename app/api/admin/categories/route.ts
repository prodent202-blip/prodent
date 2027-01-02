import { NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/auth/require-admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { slugify } from '@/lib/slugify'
import { readJsonObject, UUID_PATTERN, validText } from '@/lib/admin-input'

export async function GET() {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*, catalog:catalogs(id, name, slug)')
    .order('name')

  if (error) { console.error('Category list failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await readJsonObject(request)
  const { name, catalog_id } = body ?? {}
  if (!body || Object.keys(body).some((key) => !['name', 'catalog_id'].includes(key)) || !validText(name, 200, true) || typeof catalog_id !== 'string' || !UUID_PATTERN.test(catalog_id)) {
    return NextResponse.json({ error: 'Name and catalog are required' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('categories')
    .insert({ name: name.trim(), slug: slugify(name), catalog_id })
    .select()
    .single()

  if (error) { console.error('Category create failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
  return NextResponse.json(data)
}

export async function PUT(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await readJsonObject(request)
  const { id, name, catalog_id } = body ?? {}
  if (!body || Object.keys(body).some((key) => !['id', 'name', 'catalog_id'].includes(key)) || typeof id !== 'string' || !UUID_PATTERN.test(id) || !validText(name, 200, true) || typeof catalog_id !== 'string' || !UUID_PATTERN.test(catalog_id)) {
    return NextResponse.json({ error: 'ID, name, and catalog are required' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('categories')
    .update({ name: name.trim(), slug: slugify(name), catalog_id })
    .eq('id', id)
    .select()
    .single()

  if (error) { console.error('Category update failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
  return NextResponse.json(data)
}

export async function DELETE(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await readJsonObject(request)
  const id = body?.id
  if (!body || Object.keys(body).some((key) => key !== 'id') || typeof id !== 'string' || !UUID_PATTERN.test(id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })

  const supabase = createAdminClient()
  const { error } = await supabase.from('categories').delete().eq('id', id)

  if (error) { console.error('Category delete failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
  return NextResponse.json({ success: true })
}
