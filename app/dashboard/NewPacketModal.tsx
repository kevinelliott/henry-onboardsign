'use client'

import { useState } from 'react'

const TEMPLATE_OPTIONS = [
  { type: 'offer_letter', label: 'Offer Letter', desc: 'Employment offer with compensation and start date' },
  { type: 'nda', label: 'Non-Disclosure Agreement', desc: 'Confidentiality agreement' },
  { type: 'direct_deposit', label: 'Direct Deposit Authorization', desc: 'Banking info for payroll' },
  { type: 'benefits', label: 'Benefits Enrollment', desc: 'Health, dental, and retirement' },
  { type: 'policy', label: 'IT & Acceptable Use Policy', desc: 'Company IT policies' },
]

interface Props {
  onClose: () => void
  onCreated: () => void
}

export default function NewPacketModal({ onClose, onCreated }: Props) {
  const [step, setStep] = useState(1)
  const [employeeName, setEmployeeName] = useState('')
  const [employeeEmail, setEmployeeEmail] = useState('')
  const [employeeTitle, setEmployeeTitle] = useState('')
  const [startDate, setStartDate] = useState('')
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['offer_letter', 'nda'])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [createdToken, setCreatedToken] = useState('')

  function toggleType(type: string) {
    setSelectedTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    )
  }

  async function handleCreate() {
    if (!employeeName || !employeeEmail || selectedTypes.length === 0) {
      setError('Please fill in all required fields and select at least one document.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/packets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_name: employeeName,
          employee_email: employeeEmail,
          employee_title: employeeTitle,
          start_date: startDate || null,
          document_types: selectedTypes,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create packet')
      setCreatedToken(data.token)
      setStep(3)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create packet')
    } finally {
      setLoading(false)
    }
  }

  const signingLink = createdToken
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}/onboard/${createdToken}`
    : ''

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">New Onboarding Packet</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {step < 3 && (
            <div className="flex gap-2 mb-6">
              {[1, 2].map(s => (
                <div key={s} className={`h-1.5 flex-1 rounded-full ${s <= step ? 'bg-indigo-600' : 'bg-gray-100'}`} />
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Employee Information</h3>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Full name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={employeeName}
                  onChange={e => setEmployeeName(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Jane Smith"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Email <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  value={employeeEmail}
                  onChange={e => setEmployeeEmail(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="jane@example.com"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Job title</label>
                <input
                  type="text"
                  value={employeeTitle}
                  onChange={e => setEmployeeTitle(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Software Engineer"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Start date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                onClick={() => {
                  if (!employeeName || !employeeEmail) { setError('Name and email are required'); return }
                  setError('')
                  setStep(2)
                }}
                className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
              >
                Next: Select Documents
              </button>
              {error && <p className="text-red-500 text-sm">{error}</p>}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Select Documents</h3>
              <p className="text-sm text-gray-500">Choose which documents to include in this packet</p>
              <div className="space-y-2">
                {TEMPLATE_OPTIONS.map(opt => (
                  <label
                    key={opt.type}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      selectedTypes.includes(opt.type)
                        ? 'border-indigo-300 bg-indigo-50'
                        : 'border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(opt.type)}
                      onChange={() => toggleType(opt.type)}
                      className="mt-0.5 accent-indigo-600"
                    />
                    <div>
                      <div className="text-sm font-medium text-gray-900">{opt.label}</div>
                      <div className="text-xs text-gray-500">{opt.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 border border-gray-200 text-gray-700 py-2.5 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleCreate}
                  disabled={loading}
                  className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Packet'}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center">
              <div className="text-4xl mb-3">🎉</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Packet created!</h3>
              <p className="text-gray-500 text-sm mb-6">
                Share this link with <strong>{employeeName}</strong> to start signing.
              </p>
              <div className="bg-gray-50 rounded-xl p-3 mb-4 text-left">
                <p className="text-xs text-gray-500 mb-1">Signing link</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={signingLink}
                    className="flex-1 text-sm text-gray-900 bg-transparent outline-none truncate"
                  />
                  <button
                    onClick={() => navigator.clipboard.writeText(signingLink)}
                    className="text-xs text-indigo-600 font-medium shrink-0 hover:underline"
                  >
                    Copy
                  </button>
                </div>
              </div>
              <div className="flex gap-3">
                <a
                  href={`/onboard/${createdToken}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 border border-indigo-200 text-indigo-600 py-2.5 rounded-lg font-semibold hover:bg-indigo-50 transition-colors text-sm"
                >
                  Preview
                </a>
                <button
                  onClick={onCreated}
                  className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition-colors text-sm"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
