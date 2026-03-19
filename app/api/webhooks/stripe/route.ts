export async function POST(request: Request) {
  const body = await request.text()
  const sig = request.headers.get('stripe-signature')

  if (!sig) {
    return new Response('Missing stripe-signature header', { status: 400 })
  }

  // In production, verify the webhook signature using STRIPE_WEBHOOK_SECRET
  // For now, log and acknowledge
  console.log('[OnboardSign] Stripe webhook received')

  try {
    const event = JSON.parse(body)

    switch (event.type) {
      case 'checkout.session.completed':
        console.log('[OnboardSign] Checkout completed:', event.data.object.customer)
        break
      case 'customer.subscription.updated':
        console.log('[OnboardSign] Subscription updated:', event.data.object.id)
        break
      case 'customer.subscription.deleted':
        console.log('[OnboardSign] Subscription cancelled:', event.data.object.id)
        break
      default:
        console.log('[OnboardSign] Unhandled event type:', event.type)
    }

    return Response.json({ received: true })
  } catch (err) {
    return new Response(`Webhook error: ${err instanceof Error ? err.message : 'Unknown'}`, { status: 400 })
  }
}
