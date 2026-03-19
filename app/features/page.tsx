import Link from 'next/link'

const features = [
  {
    icon: '🔗',
    title: 'One link, everything signed',
    desc: 'Send your new hire a single URL. No login required. They sign the offer letter, NDA, direct deposit, benefits enrollment, and IT policy all in one session.',
    bg: 'bg-indigo-50',
  },
  {
    icon: '🔒',
    title: 'IT Credential Gating',
    desc: 'Our gatekeeper mechanic ensures IT cannot provision accounts until HR marks all documents as signed. The "Release Credentials" button only lights up at 100%.',
    bg: 'bg-green-50',
  },
  {
    icon: '✍️',
    title: 'Canvas Signature Pads',
    desc: 'Real drawn signatures via touch or mouse on every document. Timestamped, stored as base64, tied to the signing session with IP address logging.',
    bg: 'bg-blue-50',
  },
  {
    icon: '📊',
    title: 'HR Dashboard',
    desc: 'Track every onboarding packet at a glance. Progress bars, status badges, docs signed counters. Click any row to see full detail with timestamps.',
    bg: 'bg-yellow-50',
  },
  {
    icon: '🤖',
    title: 'MCP & REST API',
    desc: 'Full REST API for integrations. Plus an MCP server with 5 tools: list_packets, create_packet, get_packet_status, sign_document, release_credentials. Build workflows on top.',
    bg: 'bg-purple-50',
  },
  {
    icon: '⚡',
    title: 'Built for speed',
    desc: 'Create a packet in under 2 minutes. New hires complete everything in one sitting. Average time from link sent to all docs signed: under 15 minutes.',
    bg: 'bg-orange-50',
  },
]

export default function FeaturesPage() {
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

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Everything you need to onboard right</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Built for HR teams that want to stop chasing signatures and start making great first impressions.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature) => (
            <div key={feature.title} className={`${feature.bg} rounded-2xl p-7 border border-white`}>
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link href="/login" className="bg-indigo-600 text-white font-bold px-10 py-4 rounded-xl hover:bg-indigo-700 transition-colors inline-block text-lg">
            Start Free →
          </Link>
          <p className="text-sm text-gray-500 mt-3">No credit card required</p>
        </div>
      </div>
    </div>
  )
}
