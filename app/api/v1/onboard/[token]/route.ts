import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const supabase = createServiceClient()
  const { data: packet, error } = await supabase
    .from('onboarding_packets')
    .select('*')
    .eq('token', token)
    .single()

  if (error || !packet) return NextResponse.json({ error: 'Packet not found' }, { status: 404 })
  return NextResponse.json({ packet })
}
