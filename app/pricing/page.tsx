import Link from 'next/link'

const tiers = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    desc: 'Perfect for small teams and first hires.',
    cta: 'Get started free',
    ctaHref: '/login',
    highlighted: false,
    features: [
      '3 onboarding packets/month',
      '5 document types',
      'Canvas signature pads',
      'Employee portal (no login)',
      'IT credential gating',
      'Basic dashboard',
    ],
  },
  {
    name: 'Starter',
    price: '$19',
    period: '/month',
    desc: 'For growing teams with frequent hires.',
    cta: 'Start Starter',
    ctaHref: '/api/stripe/checkout?tier=starter',
    highlighted: true,
    features: [
      'Unlimited packets/month',
      '5 document types',
      'Custom document text',
      'Email notifications',
      'Priority support',
      'Everything in Free',
    ],
  },
  {
    name: 'Growth',
    price: '$49',
    period: '/month',
    desc: 'For HR teams and people ops at scale.',
    cta: 'Start Growth',
    ctaHref: '/api/stripe/checkout?tier=growth',
    highlighted: false,
    features: [
      'Everything in Starter',
      'Team seats (unlimited)',
      'Custom branding',
      'E-signature audit trail export',
      'API access',
      'MCP server integration',
      'Dedicated support',
    ],
  },
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">O</span>
            </div>
            <span className="font-bold text-gray-900">OnboardSign</span>
          </Link>
          <Link href="/login" className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
            Get started
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Simple, transparent pricing</h1>
          <p className="text-xl text-gray-600">Start free. Scale as you hire.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl p-7 ${
                tier.highlighted
                  ? 'bg-indigo-600 border-2 border-indigo-600 relative'
                  : 'bg-white border border-gray-200'
              }`}
            >
              {tier.highlighted && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-800 text-white text-xs font-bold px-3 py-1 rounded-full">
                  Most Popular
                </div>
              )}
              <div className="mb-6">
                <h2 className={`text-lg font-bold mb-1 ${tier.highlighted ? 'text-white' : 'text-gray-900'}`}>{tier.name}</h2>
                <div className="flex items-baseline gap-1">
                  <span className={`text-4xl font-bold ${tier.highlighted ? 'text-white' : 'text-gray-900'}`}>{tier.price}</span>
                  <span className={`text-sm ${tier.highlighted ? 'text-indigo-200' : 'text-gray-500'}`}>{tier.period}</span>
                </div>
                <p className={`text-sm mt-2 ${tier.highlighted ? 'text-indigo-200' : 'text-gray-500'}`}>{tier.desc}</p>
              </div>

              <ul className="space-y-3 mb-7">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span className={`mt-0.5 text-sm font-bold ${tier.highlighted ? 'text-indigo-200' : 'text-indigo-600'}`}>✓</span>
                    <span className={`text-sm ${tier.highlighted ? 'text-indigo-100' : 'text-gray-600'}`}>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={tier.ctaHref}
                className={`block text-center font-semibold py-3 rounded-xl transition-colors ${
                  tier.highlighted
                    ? 'bg-white text-indigo-600 hover:bg-indigo-50'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-gray-600 mb-6">All plans include: secure document storage, progress tracking, and the IT credential gating mechanic.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center text-sm text-gray-500">
            <span>✅ No credit card for Free tier</span>
            <span>✅ Cancel anytime</span>
            <span>✅ HTTPS encrypted</span>
          </div>
        </div>
      </div>
    </div>
  )
}
