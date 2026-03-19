import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase'
import { DOCUMENT_LABELS, DocumentType } from '@/lib/types'
import { v4 as uuidv4 } from 'uuid'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { tool, params } = body

    if (!tool) {
      return NextResponse.json({ error: 'tool is required' }, { status: 400 })
    }

    const supabase = createServiceClient()

    switch (tool) {
      case 'list_packets': {
        let query = supabase.from('onboarding_packets').select('*').order('created_at', { ascending: false })
        if (params?.status) query = query.eq('status', params.status)
        const { data, error } = await query.limit(params?.limit || 20)
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json({ packets: data || [], count: data?.length || 0 })
      }

      case 'create_packet': {
        const { employee_name, employee_email, role_title, start_date, documents } = params || {}
        if (!employee_name || !employee_email || !role_title) {
          return NextResponse.json({ error: 'employee_name, employee_email, and role_title are required' }, { status: 400 })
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
        const token = uuidv4()
        const { data: packet, error } = await supabase
          .from('onboarding_packets')
          .insert({ user_id: null, employee_name, employee_email, role_title, start_date: start_date || null, documents: docList, status: 'pending', token })
          .select()
          .single()
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://henry-onboardsign.vercel.app'
        return NextResponse.json({ packet, signing_url: `${appUrl}/onboard/${token}` })
      }

      case 'get_packet_status': {
        const { packet_id } = params || {}
        if (!packet_id) return NextResponse.json({ error: 'packet_id is required' }, { status: 400 })
        const { data: packet, error } = await supabase.from('onboarding_packets').select('*').eq('id', packet_id).single()
        if (error || !packet) return NextResponse.json({ error: 'Packet not found' }, { status: 404 })
        const signed = packet.documents.filter((d: { signed_at?: string }) => d.signed_at).length
        const total = packet.documents.length
        return NextResponse.json({
          packet_id: packet.id,
          employee_name: packet.employee_name,
          status: packet.status,
          documents_signed: signed,
          documents_total: total,
          progress_pct: total > 0 ? Math.round((signed / total) * 100) : 0,
          it_credentials_released: packet.it_credentials_released,
          completed_at: packet.completed_at,
        })
      }

      case 'sign_document': {
        const { token, document_type, employee_name } = params || {}
        if (!token || !document_type) return NextResponse.json({ error: 'token and document_type are required' }, { status: 400 })
        const { data: packet, error: fetchError } = await supabase.from('onboarding_packets').select('*').eq('token', token).single()
        if (fetchError || !packet) return NextResponse.json({ error: 'Packet not found' }, { status: 404 })
        const now = new Date().toISOString()
        const updatedDocs = packet.documents.map((doc: { type: string; signed_at?: string }) => {
          if (doc.type === document_type) return { ...doc, signed_at: now }
          return doc
        })
        const allSigned = updatedDocs.every((doc: { signed_at?: string }) => doc.signed_at)
        await supabase.from('onboarding_packets').update({ documents: updatedDocs, status: allSigned ? 'complete' : 'in_progress', completed_at: allSigned ? now : null }).eq('token', token)
        await supabase.from('document_signatures').insert({ packet_id: packet.id, document_type, employee_name: employee_name || packet.employee_name, signed_at: now })
        return NextResponse.json({ success: true, allSigned })
      }

      case 'release_credentials': {
        const { packet_id } = params || {}
        if (!packet_id) return NextResponse.json({ error: 'packet_id is required' }, { status: 400 })
        const { data: packet, error: fetchError } = await supabase.from('onboarding_packets').select('status').eq('id', packet_id).single()
        if (fetchError || !packet) return NextResponse.json({ error: 'Packet not found' }, { status: 404 })
        if (packet.status !== 'complete') return NextResponse.json({ error: 'Packet must be complete to release credentials' }, { status: 400 })
        await supabase.from('onboarding_packets').update({ it_credentials_released: true }).eq('id', packet_id)
        return NextResponse.json({ success: true, message: 'IT credentials released' })
      }

      default:
        return NextResponse.json({ error: `Unknown tool: ${tool}. Available: list_packets, create_packet, get_packet_status, sign_document, release_credentials` }, { status: 400 })
    }
  } catch (err) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
