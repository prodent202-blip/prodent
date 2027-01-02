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
    .from('catalogs')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) { console.error('Catalog list failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await readJsonObject(request)
  const { name, description } = body ?? {}
  if (!body || Object.keys(body).some((key) => !['name', 'description'].includes(key)) || !validText(name, 200, true) || (description !== undefined && description !== null && !validText(description, 20000))) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const slug = slugify(name)

  const { data, error } = await supabase
    .from('catalogs')
    .insert({ name: name.trim(), slug, description: description?.trim() || null })
    .select()
    .single()

  if (error) { console.error('Catalog create failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
  return NextResponse.json(data)
}

export async function PUT(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await readJsonObject(request)
  const { id, name, description } = body ?? {}
  if (!body || Object.keys(body).some((key) => !['id', 'name', 'description'].includes(key)) || typeof id !== 'string' || !UUID_PATTERN.test(id) || !validText(name, 200, true) || (description !== undefined && description !== null && !validText(description, 20000))) {
    return NextResponse.json({ error: 'ID and name are required' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('catalogs')
    .update({
      name: name.trim(),
      slug: slugify(name),
      description: description?.trim() || null,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) { console.error('Catalog update failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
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
  const { error } = await supabase.from('catalogs').delete().eq('id', id)

  if (error) { console.error('Catalog delete failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
  return NextResponse.json({ success: true })
}
