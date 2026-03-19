import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-bold text-indigo-600">OnboardSign</span>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">Sign in</Link>
            <Link href="/dashboard" className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-sm font-medium px-3 py-1 rounded-full mb-6">
          <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
          Trusted by 500+ HR teams
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 leading-tight mb-6">
          Secure document signing<br />
          <span className="text-indigo-600">for new hire onboarding</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
          Stop chasing signatures over email. Send your new hire a single link — they sign everything in one sitting. IT credentials are <strong>blocked until every document is complete.</strong>
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/dashboard" className="bg-indigo-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
            Start for free
          </Link>
          <Link href="/onboard/demo-token-123" className="border border-gray-200 text-gray-700 px-8 py-4 rounded-xl text-lg font-semibold hover:border-gray-300 hover:bg-gray-50 transition-colors">
            See employee view
          </Link>
        </div>
        <p className="text-sm text-gray-400 mt-4">No credit card required · 3 free packets/month</p>
      </section>

      {/* Pain point */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">The old way is broken</h2>
          <p className="text-gray-600 text-lg mb-12">HR emails PDF attachments. New hire prints, signs, scans, sends back. HR checks each one. IT finally gets access. It takes days. Documents get lost.</p>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { before: 'PDFs sent over email', after: 'Single signing link' },
              { before: 'Manual tracking in spreadsheets', after: 'Real-time completion dashboard' },
              { before: 'IT access granted on trust', after: 'IT gated until 100% signed' },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm text-left">
                <div className="text-red-500 text-sm font-medium mb-1">Before</div>
                <div className="text-gray-500 mb-4">{item.before}</div>
                <div className="text-green-600 text-sm font-medium mb-1">After OnboardSign</div>
                <div className="text-gray-900 font-medium">{item.after}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">Everything HR needs</h2>
          <p className="text-gray-600 text-center mb-16 max-w-2xl mx-auto">From offer letter to first login — all in one place</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: '📝', title: 'Packet Builder', desc: 'Create onboarding packets with offer letters, NDAs, direct deposit forms, and custom documents.' },
              { icon: '✍️', title: 'E-Signature', desc: 'Employees type their full name to sign. No apps, no accounts, no printers. Works on any device.' },
              { icon: '🔐', title: 'Access Gating', desc: 'IT system access is automatically blocked until HR confirms 100% completion. No exceptions.' },
              { icon: '📊', title: 'HR Dashboard', desc: 'See every packet at a glance. Track completion rates, identify blockers, and release credentials.' },
            ].map((f, i) => (
              <div key={i} className="bg-white border border-gray-100 rounded-xl p-6 hover:shadow-md transition-shadow">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-600 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-indigo-50 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-16">How it works</h2>
          <div className="space-y-8">
            {[
              { step: '1', title: 'HR creates an onboarding packet', desc: "Select the employee's name, email, title, and which documents to include. Takes 2 minutes." },
              { step: '2', title: 'New hire gets a magic link', desc: 'The employee receives their unique signing link. No account needed — they just click and sign.' },
              { step: '3', title: 'Documents are signed one by one', desc: 'The employee scrolls through each document and types their full name to sign. Progress is saved automatically.' },
              { step: '4', title: 'IT credentials are released', desc: 'Once all documents are signed, HR receives a notification and approves IT access. The new hire gets their credentials.' },
            ].map((s, i) => (
              <div key={i} className="flex gap-6 items-start">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">{s.step}</div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{s.title}</h3>
                  <p className="text-gray-600">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20" id="pricing">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">Simple, transparent pricing</h2>
          <p className="text-gray-600 text-center mb-16">Start free, scale as you grow</p>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              {
                name: 'Free',
                price: '$0',
                period: '/month',
                desc: 'For small teams trying things out',
                features: ['3 onboarding packets/month', 'All document types', 'E-signature', 'IT access gating', 'Email notifications'],
                cta: 'Get started free',
                highlighted: false,
              },
              {
                name: 'Starter',
                price: '$19',
                period: '/month',
                desc: 'For growing teams hiring regularly',
                features: ['25 onboarding packets/month', 'All document types', 'E-signature', 'IT access gating', 'Email notifications', 'Custom branding', 'Priority support'],
                cta: 'Start free trial',
                highlighted: true,
              },
              {
                name: 'Pro',
                price: '$49',
                period: '/month',
                desc: 'For teams with high hiring volume',
                features: ['Unlimited packets', 'All document types', 'E-signature', 'IT access gating', 'Email notifications', 'Custom branding', 'Priority support', 'API access', 'SSO'],
                cta: 'Start free trial',
                highlighted: false,
              },
            ].map((plan) => (
              <div key={plan.name} className={`rounded-2xl p-8 ${plan.highlighted ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 scale-105' : 'bg-white border border-gray-100'}`}>
                <div className={`text-sm font-medium mb-1 ${plan.highlighted ? 'text-indigo-200' : 'text-indigo-600'}`}>{plan.name}</div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className={`text-sm ${plan.highlighted ? 'text-indigo-200' : 'text-gray-500'}`}>{plan.period}</span>
                </div>
                <p className={`text-sm mb-6 ${plan.highlighted ? 'text-indigo-200' : 'text-gray-500'}`}>{plan.desc}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <svg className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? 'text-indigo-200' : 'text-indigo-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/dashboard"
                  className={`block text-center py-3 rounded-xl font-semibold transition-colors ${
                    plan.highlighted
                      ? 'bg-white text-indigo-600 hover:bg-indigo-50'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-900 py-20 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to fix your onboarding?</h2>
          <p className="text-gray-400 mb-8">Join 500+ HR teams who stopped chasing signatures over email.</p>
          <Link href="/dashboard" className="inline-block bg-indigo-500 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-indigo-400 transition-colors">
            Get started free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-bold text-indigo-600">OnboardSign</span>
          <p className="text-sm text-gray-400">2026 OnboardSign. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
