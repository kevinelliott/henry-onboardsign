import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

const PRICES: Record<string, { name: string; amount: number }> = {
  starter: { name: 'OnboardSign Starter', amount: 1900 },
  growth: { name: 'OnboardSign Growth', amount: 4900 },
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const tier = searchParams.get('tier') || 'starter'
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://henry-onboardsign.vercel.app'

  if (!PRICES[tier]) {
    return NextResponse.json({ error: 'Invalid tier' }, { status: 400 })
  }

  try {
    const stripe = getStripe()
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: PRICES[tier].name },
            unit_amount: PRICES[tier].amount,
            recurring: { interval: 'month' },
          },
          quantity: 1,
        },
      ],
      success_url: `${appUrl}/dashboard?upgraded=true`,
      cancel_url: `${appUrl}/pricing`,
    })

    return NextResponse.redirect(session.url || `${appUrl}/pricing`)
  } catch (err) {
    // Stripe not configured — redirect to login
    return NextResponse.redirect(`${appUrl}/login`)
  }
}
