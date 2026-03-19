import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase'
import { DOCUMENT_LABELS, DocumentType } from '@/lib/types'
import { v4 as uuidv4 } from 'uuid'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { employee_name, employee_email, role_title, start_date, documents } = body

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
    const token = uuidv4()

    const { data: packet, error } = await supabase
      .from('onboarding_packets')
      .insert({
        user_id: null,
        employee_name: employee_name || 'Alex Chen',
        employee_email: employee_email || 'alex.chen@example.com',
        role_title: role_title || 'Software Engineer',
        start_date: start_date || null,
        documents: docList,
        status: 'pending',
        token,
      })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ token: packet.token, packet })
  } catch (err) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
