import { NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/auth/require-admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSafeMapEmbedUrl } from '@/lib/validate-map-embed'

const limits: Record<string, number> = { contact_email: 254, contact_phone: 40, contact_location: 200, whatsapp_number: 15, whatsapp_message: 500, map_embed_url: 2000 }
const allowed = new Set(Object.keys(limits))

export async function GET() {
  if (!(await requireAdminSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { data, error } = await createAdminClient().from('site_settings').select('*')
    if (error) throw error
    return NextResponse.json(data)
  } catch (error) { console.error('Settings load failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
}

export async function PUT(request: Request) {
  if (!(await requireAdminSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  let body: unknown
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid settings' }, { status: 400 }) }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: 'Invalid settings' }, { status: 400 })
  const record = body as Record<string, unknown>
  if (Object.keys(record).some((key) => key !== 'settings' && key !== 'key' && key !== 'value')) return NextResponse.json({ error: 'Unknown setting' }, { status: 400 })
  let entries: unknown[]
  if (Array.isArray(record.settings) && Object.keys(record).length === 1) entries = record.settings
  else if (typeof record.key === 'string' && Object.keys(record).length === 2) entries = [{ key: record.key, value: record.value }]
  else return NextResponse.json({ error: 'Invalid settings' }, { status: 400 })
  if (!entries.length || entries.length > allowed.size) return NextResponse.json({ error: 'Invalid settings' }, { status: 400 })
  const rows: Array<{ key: string; value: string }> = []
  const seen = new Set<string>()
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return NextResponse.json({ error: 'Invalid setting' }, { status: 400 })
    const { key, value } = entry as Record<string, unknown>
    if (typeof key !== 'string' || !allowed.has(key) || seen.has(key) || typeof value !== 'string' || value.length > limits[key]) return NextResponse.json({ error: 'Invalid setting' }, { status: 400 })
    if (key === 'contact_email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return NextResponse.json({ error: 'Invalid setting' }, { status: 400 })
    if (key === 'whatsapp_number' && !/^\d{6,15}$/.test(value)) return NextResponse.json({ error: 'Invalid setting' }, { status: 400 })
    if (key === 'contact_phone' && !/^[\d +()-]*$/.test(value)) return NextResponse.json({ error: 'Invalid setting' }, { status: 400 })
    if (key === 'map_embed_url' && !isSafeMapEmbedUrl(value)) return NextResponse.json({ error: 'Invalid setting' }, { status: 400 })
    rows.push({ key, value }); seen.add(key)
  }
  try {
    const { data, error } = await createAdminClient().from('site_settings').upsert(rows).select()
    if (error) throw error
    return NextResponse.json(data)
  } catch (error) { console.error('Settings save failed', error); return NextResponse.json({ error: 'Request failed' }, { status: 500 }) }
}
