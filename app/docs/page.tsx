import Link from 'next/link'

export default function DocsPage() {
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
            Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">API & MCP Documentation</h1>
        <p className="text-gray-600 mb-10">Integrate OnboardSign into your HR tools and agent workflows.</p>

        {/* REST API */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-gray-900 mb-1">REST API</h2>
          <p className="text-gray-500 text-sm mb-6">Base URL: <code className="bg-gray-100 px-2 py-0.5 rounded text-sm">https://henry-onboardsign.vercel.app/api/v1</code></p>

          <div className="space-y-4">
            {[
              {
                method: 'GET',
                path: '/packets',
                auth: true,
                desc: 'List all onboarding packets for the authenticated user.',
                response: '{ packets: OnboardingPacket[] }',
              },
              {
                method: 'POST',
                path: '/packets',
                auth: true,
                desc: 'Create a new onboarding packet.',
                body: '{ employee_name, employee_email, role_title, start_date?, documents: DocumentType[] }',
                response: '{ packet: OnboardingPacket }',
              },
              {
                method: 'GET',
                path: '/packets/:id',
                auth: true,
                desc: 'Get a single packet by ID.',
                response: '{ packet: OnboardingPacket }',
              },
              {
                method: 'DELETE',
                path: '/packets/:id',
                auth: true,
                desc: 'Delete a packet.',
                response: '{ success: true }',
              },
              {
                method: 'GET',
                path: '/onboard/:token',
                auth: false,
                desc: 'Get packet by token (public, for employee portal).',
                response: '{ packet: OnboardingPacket }',
              },
              {
                method: 'POST',
                path: '/onboard/:token/sign',
                auth: false,
                desc: 'Sign a document in a packet.',
                body: '{ documentType: DocumentType, signatureData: string, employeeFields: object }',
                response: '{ success: true, allSigned: boolean }',
              },
              {
                method: 'POST',
                path: '/packets/:id/release-credentials',
                auth: true,
                desc: 'Release IT credentials for a completed packet.',
                response: '{ success: true }',
              },
            ].map((ep) => (
              <div key={ep.path + ep.method} className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-3 bg-gray-50">
                  <span className={`text-xs font-bold px-2 py-1 rounded ${
                    ep.method === 'GET' ? 'bg-blue-100 text-blue-700' :
                    ep.method === 'POST' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>{ep.method}</span>
                  <code className="text-sm font-mono text-gray-700">{ep.path}</code>
                  {ep.auth ? (
                    <span className="ml-auto text-xs text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded">🔑 Auth required</span>
                  ) : (
                    <span className="ml-auto text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded">🌐 Public</span>
                  )}
                </div>
                <div className="px-4 py-3">
                  <p className="text-sm text-gray-600 mb-2">{ep.desc}</p>
                  {ep.body && (
                    <div className="mb-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Request body</span>
                      <code className="block mt-1 text-xs bg-gray-50 px-3 py-2 rounded text-gray-700">{ep.body}</code>
                    </div>
                  )}
                  <div>
                    <span className="text-xs font-semibold text-gray-500 uppercase">Response</span>
                    <code className="block mt-1 text-xs bg-gray-50 px-3 py-2 rounded text-gray-700">{ep.response}</code>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Authentication */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Authentication</h2>
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
            <p className="text-sm text-gray-600 mb-3">Pass your Supabase JWT token as a Bearer token:</p>
            <code className="block text-xs bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-700">
              Authorization: Bearer &lt;supabase_access_token&gt;
            </code>
          </div>
        </section>

        {/* MCP */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-gray-900 mb-2">MCP Server</h2>
          <p className="text-gray-500 text-sm mb-6">
            Endpoint: <code className="bg-gray-100 px-2 py-0.5 rounded text-sm">POST /api/mcp</code>
          </p>

          <div className="space-y-4">
            {[
              {
                tool: 'list_packets',
                desc: 'List all onboarding packets.',
                params: 'status? (pending|in_progress|complete|expired), limit? (default 20)',
              },
              {
                tool: 'create_packet',
                desc: 'Create a new onboarding packet and return the signing URL.',
                params: 'employee_name, employee_email, role_title, start_date?, documents?',
              },
              {
                tool: 'get_packet_status',
                desc: 'Get the current status and document signing progress for a packet.',
                params: 'packet_id',
              },
              {
                tool: 'sign_document',
                desc: 'Sign a document in a packet (for testing/automation).',
                params: 'token, document_type, employee_name',
              },
              {
                tool: 'release_credentials',
                desc: 'Release IT credentials for a completed packet.',
                params: 'packet_id',
              },
            ].map((tool) => (
              <div key={tool.tool} className="border border-gray-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <code className="text-sm font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">{tool.tool}</code>
                </div>
                <p className="text-sm text-gray-600 mb-2">{tool.desc}</p>
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase">Parameters</span>
                  <code className="block mt-1 text-xs bg-gray-50 px-3 py-2 rounded text-gray-600">{tool.params}</code>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 bg-indigo-50 border border-indigo-200 rounded-xl p-5">
            <p className="text-sm font-semibold text-indigo-900 mb-2">MCP Request Format</p>
            <pre className="text-xs text-indigo-800 overflow-x-auto">{`POST /api/mcp
Content-Type: application/json
Authorization: Bearer <token>

{
  "tool": "create_packet",
  "params": {
    "employee_name": "Alex Chen",
    "employee_email": "alex@example.com",
    "role_title": "Software Engineer",
    "start_date": "2026-03-24",
    "documents": ["offer_letter", "nda", "direct_deposit", "benefits_enrollment", "it_policy"]
  }
}`}</pre>
          </div>
        </section>

        {/* Document types */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Document Types</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {['offer_letter', 'nda', 'direct_deposit', 'benefits_enrollment', 'it_policy'].map((type) => (
              <code key={type} className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-sm text-center">
                {type}
              </code>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
