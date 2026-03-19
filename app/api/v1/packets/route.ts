import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase'
import { DOCUMENT_LABELS, DocumentType } from '@/lib/types'
import { v4 as uuidv4 } from 'uuid'

export const dynamic = 'force-dynamic'

async function getUserFromRequest(req: NextRequest) {
  const auth = req.headers.get('authorization')
  if (auth) {
    const token = auth.replace('Bearer ', '')
    const supabase = createServiceClient()
    const { data } = await supabase.auth.getUser(token)
    if (data?.user) return data.user
  }
  return null
}

export async function GET(req: NextRequest) {
  const supabase = createServiceClient()
  const user = await getUserFromRequest(req)

  let query = supabase.from('onboarding_packets').select('*').order('created_at', { ascending: false })
  if (user) {
    query = query.eq('user_id', user.id)
  }

  const { data: packets, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ packets: packets || [] })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { employee_name, employee_email, role_title, start_date, documents } = body

    if (!employee_name || !employee_email || !role_title) {
      return NextResponse.json({ error: 'Missing required fields: employee_name, employee_email, role_title' }, { status: 400 })
    }

    const docTypes: DocumentType[] = documents || ['offer_letter', 'nda', 'direct_deposit', 'benefits_enrollment', 'it_policy']
    const docList = docTypes.map((type: DocumentType) => ({
      id: uuidv4(),
      type,
      label: DOCUMENT_LABELS[type],
      required: true,
      signed_at: null,
      signature_data: null,
    }))

    const supabase = createServiceClient()
    const user = await getUserFromRequest(req)

    const { data: packet, error } = await supabase
      .from('onboarding_packets')
      .insert({
        user_id: user?.id || null,
        employee_name,
        employee_email,
        role_title,
        start_date: start_date || null,
        documents: docList,
        status: 'pending',
        token: uuidv4(),
      })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ packet })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
