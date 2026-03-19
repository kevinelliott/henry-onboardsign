import { createServiceClient } from '@/lib/supabase'

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = createServiceClient()

  try {
    const { data: packet, error: fetchError } = await supabase
      .from('packets')
      .select('*')
      .eq('id', id)
      .single()

    if (fetchError || !packet) {
      return Response.json({ error: 'Packet not found' }, { status: 404 })
    }

    if (packet.status !== 'completed') {
      return Response.json({ error: 'Packet is not yet completed' }, { status: 400 })
    }

    const { error: updateError } = await supabase
      .from('packets')
      .update({
        hr_confirmed: true,
        it_provisioned: true,
      })
      .eq('id', id)

    if (updateError) throw updateError

    console.log(`[OnboardSign] IT credentials released for: ${packet.employee_name} (${packet.employee_email})`)

    return Response.json({ success: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json({ error: message }, { status: 500 })
  }
}
