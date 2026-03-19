import { createServiceClient } from '@/lib/supabase'

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const supabase = createServiceClient()

  try {
    const { data: packet, error: packetError } = await supabase
      .from('packets')
      .select('*')
      .eq('token', token)
      .single()

    if (packetError || !packet) {
      return Response.json({ error: 'Packet not found' }, { status: 404 })
    }

    const { data: docs } = await supabase
      .from('packet_documents')
      .select('*')
      .eq('packet_id', packet.id)

    const allSigned = docs?.every((d: { requires_signature: boolean; status: string }) => !d.requires_signature || d.status === 'signed')
    if (!allSigned) {
      return Response.json({ error: 'Not all documents are signed' }, { status: 400 })
    }

    await supabase
      .from('packets')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', packet.id)

    console.log(`[OnboardSign] Packet completed: ${packet.employee_name} (${packet.employee_email})`)

    return Response.json({ success: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json({ error: message }, { status: 500 })
  }
}
