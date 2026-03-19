'use client'

import { useState } from 'react'
import Link from 'next/link'
import { DOCUMENT_LABELS, DOCUMENT_DESCRIPTIONS, DOCUMENT_ICONS, DocumentType } from '@/lib/types'

const DOC_TYPES: DocumentType[] = ['offer_letter', 'nda', 'direct_deposit', 'benefits_enrollment', 'it_policy']

export default function NewPacketPage() {
  const [form, setForm] = useState({
    employee_name: '',
    employee_email: '',
    role_title: '',
    start_date: '',
  })
  const [selectedDocs, setSelectedDocs] = useState<Set<DocumentType>>(new Set(DOC_TYPES))
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<{ token: string; name: string } | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const toggleDoc = (type: DocumentType) => {
    setSelectedDocs((prev) => {
      const next = new Set(prev)
      if (next.has(type)) next.delete(type)
      else next.add(type)
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedDocs.size === 0) {
      setError('Please select at least one document type.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/v1/packets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          documents: Array.from(selectedDocs),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create packet')
      setSuccess({ token: data.packet.token, name: form.employee_name })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
    setLoading(false)
  }

  const signingUrl = success ? `${typeof window !== 'undefined' ? window.location.origin : ''}/onboard/${success.token}` : ''

  const copyLink = () => {
    navigator.clipboard.writeText(signingUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
        <div className="max-w-lg w-full text-center">
          <div className="text-5xl mb-4">🎉</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Packet Created!</h1>
          <p className="text-gray-600 mb-8">
            Send this link to <strong>{success.name}</strong> to complete their onboarding documents.
          </p>
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-6">
            <div className="text-sm text-gray-500 mb-2 font-medium">Employee signing link</div>
            <div className="bg-gray-50 rounded-xl px-4 py-3 font-mono text-sm text-gray-700 break-all mb-4">
              {signingUrl}
            </div>
            <button
              onClick={copyLink}
              className={`w-full py-3 rounded-xl font-semibold transition-colors ${copied ? 'bg-green-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
            >
              {copied ? '✓ Copied!' : '📋 Copy Link'}
            </button>
          </div>
          <div className="flex gap-3">
            <Link href="/dashboard" className="flex-1 text-center bg-white border border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors">
              Back to Dashboard
            </Link>
            <button
              onClick={() => { setSuccess(null); setForm({ employee_name: '', employee_email: '', role_title: '', start_date: '' }); setSelectedDocs(new Set(DOC_TYPES)) }}
              className="flex-1 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Create Another
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4 h-16">
          <Link href="/dashboard" className="text-gray-400 hover:text-gray-600">←</Link>
          <div>
            <h1 className="font-bold text-gray-900">Create Onboarding Packet</h1>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Employee info */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Employee Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee Name *</label>
                <input
                  type="text"
                  required
                  value={form.employee_name}
                  onChange={(e) => setForm({ ...form, employee_name: e.target.value })}
                  placeholder="Alex Chen"
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee Email *</label>
                <input
                  type="email"
                  required
                  value={form.employee_email}
                  onChange={(e) => setForm({ ...form, employee_email: e.target.value })}
                  placeholder="alex@email.com"
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role / Title *</label>
                <input
                  type="text"
                  required
                  value={form.role_title}
                  onChange={(e) => setForm({ ...form, role_title: e.target.value })}
                  placeholder="Software Engineer"
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Document selection */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Documents to Include</h2>
            <p className="text-sm text-gray-500 mb-5">Select which documents this employee needs to sign.</p>
            <div className="space-y-3">
              {DOC_TYPES.map((type) => (
                <label
                  key={type}
                  className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedDocs.has(type) ? 'border-indigo-300 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedDocs.has(type)}
                    onChange={() => toggleDoc(type)}
                    className="mt-0.5 w-4 h-4 accent-indigo-600"
                  />
                  <div className="flex items-start gap-3 flex-1">
                    <span className="text-xl">{DOCUMENT_ICONS[type]}</span>
                    <div>
                      <div className="font-medium text-sm text-gray-900">{DOCUMENT_LABELS[type]}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{DOCUMENT_DESCRIPTIONS[type]}</div>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>
          )}

          <div className="flex gap-3">
            <Link href="/dashboard" className="flex-1 text-center bg-white border border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Creating...' : `Create Packet & Get Link →`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
