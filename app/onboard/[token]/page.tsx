'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'next/navigation'

interface PacketDoc {
  id: string
  name: string
  type: string
  content: string
  requires_signature: boolean
  status: 'pending' | 'viewed' | 'signed' | 'skipped'
  signed_at: string | null
  signature_data: string | null
  order_index: number
}

interface Packet {
  id: string
  token: string
  employee_name: string
  employee_email: string
  employee_title: string | null
  start_date: string | null
  status: 'pending' | 'in_progress' | 'completed' | 'expired'
  expires_at: string
}

export default function OnboardPage() {
  const params = useParams()
  const token = params?.token as string

  const [packet, setPacket] = useState<Packet | null>(null)
  const [docs, setDocs] = useState<PacketDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeDocId, setActiveDocId] = useState<string | null>(null)
  const [signature, setSignature] = useState('')
  const [signing, setSigning] = useState(false)
  const [signError, setSignError] = useState('')
  const [hasScrolled, setHasScrolled] = useState(false)
  const [allDone, setAllDone] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  const fetchPacket = useCallback(async () => {
    try {
      const res = await fetch(`/api/packets/${token}`)
      if (!res.ok) {
        const d = await res.json()
        setError(d.error || 'Packet not found')
        return
      }
      const data = await res.json()
      setPacket(data.packet)
      setDocs(data.documents)
      if (data.packet.status === 'completed') {
        setAllDone(true)
      } else {
        const firstUnsigned = data.documents.find((d: PacketDoc) => d.status !== 'signed' && d.requires_signature)
        if (firstUnsigned) setActiveDocId(firstUnsigned.id)
        else if (data.documents.length > 0 && data.documents.every((d: PacketDoc) => !d.requires_signature || d.status === 'signed')) {
          setAllDone(true)
        }
      }
    } catch {
      setError('Failed to load onboarding packet')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { fetchPacket() }, [fetchPacket])

  useEffect(() => {
    setHasScrolled(false)
    setSignature('')
    setSignError('')
    if (contentRef.current) contentRef.current.scrollTop = 0
  }, [activeDocId])

  function handleScroll() {
    if (!contentRef.current) return
    const el = contentRef.current
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 50) setHasScrolled(true)
  }

  async function handleSign() {
    if (!packet || !activeDocId) return
    if (signature.trim().toLowerCase() !== packet.employee_name.toLowerCase()) {
      setSignError(`Please type your full name exactly: "${packet.employee_name}"`)
      return
    }
    setSigning(true)
    setSignError('')
    try {
      const res = await fetch(`/api/packets/${token}/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ document_id: activeDocId, signature_data: signature }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to sign')

      const updatedDocs = docs.map(d =>
        d.id === activeDocId
          ? { ...d, status: 'signed' as const, signed_at: new Date().toISOString(), signature_data: signature }
          : d
      )
      setDocs(updatedDocs)
      setSignature('')

      const nextDoc = updatedDocs.find(d => d.status !== 'signed' && d.requires_signature)
      if (nextDoc) {
        setActiveDocId(nextDoc.id)
      } else {
        await fetch(`/api/packets/${token}/complete`, { method: 'POST' })
        setAllDone(true)
        setActiveDocId(null)
      }
    } catch (err: unknown) {
      setSignError(err instanceof Error ? err.message : 'Failed to sign document')
    } finally {
      setSigning(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-gray-500 text-sm">Loading your onboarding...</p>
      </div>
    </div>
  )

  if (error || !packet) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-5xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Link not found</h1>
        <p className="text-gray-600">{error || 'This onboarding link may be invalid or expired. Contact your HR team for a new link.'}</p>
      </div>
    </div>
  )

  if (packet.status === 'expired' || new Date(packet.expires_at) < new Date()) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-5xl mb-4">⏰</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">This link has expired</h1>
        <p className="text-gray-600">Your onboarding link has expired. Please contact your HR team to get a new link.</p>
      </div>
    </div>
  )

  if (allDone) return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-green-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">All done!</h1>
        <p className="text-gray-600 mb-2">
          You&apos;ve completed all your onboarding documents, {packet.employee_name.split(' ')[0]}.
        </p>
        {packet.start_date && (
          <p className="text-indigo-600 font-medium mb-6">
            See you on {new Date(packet.start_date).toLocaleDateString()}!
          </p>
        )}
        <p className="text-gray-500 text-sm">
          Your IT credentials will be released once HR reviews your completed packet. Keep an eye on your inbox.
        </p>
        <div className="mt-8 bg-white rounded-2xl p-6 border border-gray-100 text-left">
          <h3 className="font-semibold text-gray-900 mb-3 text-sm">Documents signed</h3>
          {docs.map(doc => (
            <div key={doc.id} className="flex items-center gap-2 py-1.5">
              <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-sm text-gray-700">{doc.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const activeDoc = docs.find(d => d.id === activeDocId)
  const signedCount = docs.filter(d => d.status === 'signed').length
  const progress = docs.length > 0 ? Math.round((signedCount / docs.length) * 100) : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="font-bold text-indigo-600">OnboardSign</span>
              <span className="text-gray-300 mx-2">·</span>
              <span className="text-sm text-gray-600">Hi, {packet.employee_name.split(' ')[0]}!</span>
            </div>
            <span className="text-sm text-gray-500">{signedCount} of {docs.length} signed</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-64 shrink-0">
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Documents</h2>
            <div className="space-y-1">
              {docs.map(doc => (
                <button
                  key={doc.id}
                  onClick={() => setActiveDocId(doc.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors text-sm ${
                    activeDocId === doc.id ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <span className="flex-shrink-0">
                    {doc.status === 'signed' ? (
                      <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    ) : (
                      <span className={`w-4 h-4 rounded-full border-2 block ${activeDocId === doc.id ? 'border-indigo-400' : 'border-gray-200'}`} />
                    )}
                  </span>
                  <span className="truncate">{doc.name}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0">
          {activeDoc ? (
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden flex flex-col" style={{ maxHeight: 'calc(100vh - 180px)' }}>
              <div className="px-6 py-4 border-b border-gray-100 flex-shrink-0">
                <h1 className="font-semibold text-gray-900">{activeDoc.name}</h1>
                {activeDoc.status === 'signed' && (
                  <p className="text-green-600 text-sm mt-0.5">
                    Signed on {new Date(activeDoc.signed_at!).toLocaleDateString()}
                  </p>
                )}
              </div>

              <div
                ref={contentRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto px-6 py-5"
              >
                <div
                  className="prose prose-sm max-w-none text-gray-700"
                  dangerouslySetInnerHTML={{ __html: activeDoc.content }}
                />
                <div className="h-8" />
              </div>

              {activeDoc.requires_signature && activeDoc.status !== 'signed' && (
                <div className="border-t border-gray-100 px-6 py-5 flex-shrink-0 bg-gray-50">
                  {!hasScrolled && (
                    <p className="text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3 flex items-center gap-2">
                      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                      Scroll to the bottom of the document to sign
                    </p>
                  )}
                  <div className="mb-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type your full name to sign
                    </label>
                    <input
                      type="text"
                      value={signature}
                      onChange={e => { setSignature(e.target.value); setSignError('') }}
                      disabled={!hasScrolled}
                      placeholder={`Type "${packet.employee_name}"`}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100 disabled:text-gray-400"
                    />
                    {signError && <p className="text-red-500 text-xs mt-1">{signError}</p>}
                  </div>
                  <button
                    onClick={handleSign}
                    disabled={!hasScrolled || !signature.trim() || signing}
                    className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {signing ? 'Signing...' : 'Sign Document'}
                  </button>
                </div>
              )}

              {activeDoc.status === 'signed' && (
                <div className="border-t border-green-100 px-6 py-4 bg-green-50 flex-shrink-0">
                  <p className="text-green-700 text-sm font-medium flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Signed by {activeDoc.signature_data}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
              <div className="text-4xl mb-3">👋</div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Welcome, {packet.employee_name.split(' ')[0]}!</h2>
              <p className="text-gray-500 text-sm">Select a document from the sidebar to get started with your onboarding.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
