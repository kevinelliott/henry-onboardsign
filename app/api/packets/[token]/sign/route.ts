import { createServiceClient } from '@/lib/supabase'
import { headers } from 'next/headers'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const supabase = createServiceClient()

  try {
    const body = await request.json()
    const { document_id, signature_data } = body

    if (!document_id || !signature_data) {
      return Response.json({ error: 'document_id and signature_data are required' }, { status: 400 })
    }

    const { data: packet, error: packetError } = await supabase
      .from('packets')
      .select('*')
      .eq('token', token)
      .single()

    if (packetError || !packet) {
      return Response.json({ error: 'Packet not found' }, { status: 404 })
    }

    if (packet.status === 'expired') {
      return Response.json({ error: 'Packet has expired' }, { status: 400 })
    }

    const headersList = await headers()
    const ip = headersList.get('x-forwarded-for')?.split(',')[0] || 'unknown'

    const { error: docError } = await supabase
      .from('packet_documents')
      .update({
        status: 'signed',
        signed_at: new Date().toISOString(),
        signature_data,
        ip_address: ip,
      })
      .eq('id', document_id)
      .eq('packet_id', packet.id)

    if (docError) throw docError

    if (packet.status === 'pending') {
      await supabase
        .from('packets')
        .update({ status: 'in_progress' })
        .eq('id', packet.id)
    }

    return Response.json({ success: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json({ error: message }, { status: 500 })
  }
}
