import { createServiceClient } from '@/lib/supabase'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const supabase = createServiceClient()

  const { data: packet, error } = await supabase
    .from('packets')
    .select('*')
    .eq('token', token)
    .single()

  if (error || !packet) {
    return Response.json({ error: 'Packet not found' }, { status: 404 })
  }

  const { data: documents } = await supabase
    .from('packet_documents')
    .select('*')
    .eq('packet_id', packet.id)
    .order('order_index', { ascending: true })

  return Response.json({ packet, documents: documents || [] })
}
