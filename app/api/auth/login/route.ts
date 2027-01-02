import { NextResponse } from 'next/server'
import { isAdminUser } from '@/lib/auth/admin'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })

    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json(
        {
          error: 'Invalid email or password',
        },
        { status: 500 },
      )
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })

    if (error || !data.user) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    if (!isAdminUser(data.user)) {
      await supabase.auth.signOut()
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
  }
}
