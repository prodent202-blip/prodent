import { NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/auth/require-admin'
import { createAdminClient } from '@/lib/supabase/admin'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const IMAGE_TYPES = {
  'image/jpeg': { extension: 'jpg', bytes: [0xff, 0xd8, 0xff] },
  'image/png': { extension: 'png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
} as const

function detectedType(bytes: Uint8Array): keyof typeof IMAGE_TYPES | 'image/webp' | null {
  for (const [type, magic] of Object.entries(IMAGE_TYPES)) {
    if (magic.bytes.every((byte, index) => bytes[index] === byte)) return type as keyof typeof IMAGE_TYPES
  }
  if (bytes.length >= 12 && String.fromCharCode(...bytes.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.subarray(8, 12)) === 'WEBP') return 'image/webp'
  return null
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let file: File | null
  try {
    const formData = await request.formData()
    const value = formData.get('file')
    file = value instanceof File ? value : null
  } catch {
    return NextResponse.json({ error: 'Invalid upload' }, { status: 400 })
  }

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: 'Upload too large' }, { status: 413 })
  const buffer = Buffer.from(await file.arrayBuffer())
  const type = detectedType(buffer)
  if (!type) return NextResponse.json({ error: 'Unsupported image' }, { status: 400 })
  const extension = type === 'image/webp' ? 'webp' : IMAGE_TYPES[type].extension
  const fileName = `${crypto.randomUUID()}.${extension}`
  const supabase = createAdminClient()

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(fileName, buffer, {
      contentType: type,
      upsert: false,
    })

  if (uploadError) {
    console.error('Product image upload failed', uploadError)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }

  const { data } = supabase.storage.from('product-images').getPublicUrl(fileName)

  return NextResponse.json({ url: data.publicUrl })
}
