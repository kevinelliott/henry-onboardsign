import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const supabase = createServiceClient()

  const [packetsResult, signaturesResult] = await Promise.all([
    supabase.from('onboarding_packets').select('status, it_credentials_released, created_at'),
    supabase.from('document_signatures').select('id, signed_at'),
  ])

  const packets = packetsResult.data || []
  const stats = {
    total_packets: packets.length,
    pending: packets.filter((p) => p.status === 'pending').length,
    in_progress: packets.filter((p) => p.status === 'in_progress').length,
    complete: packets.filter((p) => p.status === 'complete').length,
    expired: packets.filter((p) => p.status === 'expired').length,
    it_released: packets.filter((p) => p.it_credentials_released).length,
    total_signatures: signaturesResult.data?.length || 0,
  }

  return NextResponse.json({ stats })
}
