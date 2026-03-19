import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = createServiceClient()

  const { data: packet, error: fetchError } = await supabase
    .from('onboarding_packets')
    .select('*')
    .eq('id', id)
    .single()

  if (fetchError || !packet) return NextResponse.json({ error: 'Packet not found' }, { status: 404 })
  if (packet.status !== 'complete') return NextResponse.json({ error: 'Packet is not complete' }, { status: 400 })

  const { error } = await supabase
    .from('onboarding_packets')
    .update({ it_credentials_released: true })
    .eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
