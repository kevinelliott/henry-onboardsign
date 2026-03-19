import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params
    const body = await req.json()
    const { documentType, signatureData, employeeFields } = body

    if (!documentType) {
      return NextResponse.json({ error: 'documentType is required' }, { status: 400 })
    }

    const supabase = createServiceClient()

    const { data: packet, error: fetchError } = await supabase
      .from('onboarding_packets')
      .select('*')
      .eq('token', token)
      .single()

    if (fetchError || !packet) return NextResponse.json({ error: 'Packet not found' }, { status: 404 })
    if (packet.status === 'expired') return NextResponse.json({ error: 'This packet has expired' }, { status: 410 })

    const now = new Date().toISOString()
    const updatedDocs = packet.documents.map((doc: { type: string; signed_at?: string; signature_data?: string }) => {
      if (doc.type === documentType) {
        return { ...doc, signed_at: now, signature_data: signatureData || null }
      }
      return doc
    })

    const allSigned = updatedDocs.every((doc: { signed_at?: string }) => doc.signed_at)
    const newStatus = allSigned ? 'complete' : 'in_progress'

    const { error: updateError } = await supabase
      .from('onboarding_packets')
      .update({
        documents: updatedDocs,
        status: newStatus,
        completed_at: allSigned ? now : null,
      })
      .eq('token', token)

    if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })

    const ipAddress = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
    await supabase.from('document_signatures').insert({
      packet_id: packet.id,
      document_type: documentType,
      employee_name: employeeFields?.employee_name || packet.employee_name,
      signature_data: signatureData || null,
      ip_address: ipAddress,
      signed_at: now,
    })

    return NextResponse.json({ success: true, allSigned, status: newStatus })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
