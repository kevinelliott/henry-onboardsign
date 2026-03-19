'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { OnboardingPacket, Document, DocumentType, DOCUMENT_LABELS, DOCUMENT_ICONS } from '@/lib/types'

function SignatureCanvas({ onSave }: { onSave: (data: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [drawing, setDrawing] = useState(false)
  const [hasDrawn, setHasDrawn] = useState(false)

  const getPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect()
    if ('touches' in e) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top }
    }
    return { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY }
  }

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    ctx.strokeStyle = '#1e293b'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    const pos = getPos(e, canvas)
    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
    setDrawing(true)
    setHasDrawn(true)
  }

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    if (!drawing) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const pos = getPos(e, canvas)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
  }

  const stopDraw = () => setDrawing(false)

  const clear = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setHasDrawn(false)
  }

  const save = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    onSave(canvas.toDataURL())
  }

  return (
    <div>
      <div className="border-2 border-dashed border-gray-300 rounded-xl overflow-hidden bg-gray-50 mb-2">
        <canvas
          ref={canvasRef}
          width={480}
          height={120}
          className="w-full touch-none cursor-crosshair"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-400">Sign above using your mouse or finger</p>
        <div className="flex gap-2">
          <button type="button" onClick={clear} className="text-xs text-gray-500 hover:text-gray-700 underline">Clear</button>
          {hasDrawn && (
            <button type="button" onClick={save} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium underline">Use this signature</button>
          )}
        </div>
      </div>
    </div>
  )
}

function OfferLetterPanel({ employeeName, onSign }: { employeeName: string; onSign: (sig: string, fields: Record<string, string>) => void }) {
  const [name, setName] = useState(employeeName)
  const [sig, setSig] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!sig) { alert('Please add your signature'); return }
    setLoading(true)
    await onSign(sig, { employee_name: name })
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 max-h-48 overflow-y-auto leading-relaxed">
        <p className="font-semibold mb-2">Employment Offer Letter</p>
        <p>Dear {employeeName},</p><br/>
        <p>We are pleased to offer you a position with our company. This letter outlines the terms and conditions of your employment offer.</p><br/>
        <p><strong>Position:</strong> You will be joining our team in a full-time capacity. Your role, responsibilities, and compensation are as discussed during the interview process.</p><br/>
        <p><strong>At-Will Employment:</strong> This offer does not constitute a contract of employment for any specific duration. Employment is at-will.</p><br/>
        <p>By signing below, you accept the terms of this offer. This offer is contingent upon completion of all required onboarding documentation.</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Your full name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Signature</label>
        <SignatureCanvas onSave={setSig} />
        {sig && <p className="text-xs text-green-600 mt-1">Signature captured</p>}
      </div>
      <button onClick={submit} disabled={loading || !sig} className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50">
        {loading ? 'Signing...' : 'I accept this offer → Sign'}
      </button>
    </div>
  )
}

function NDAPanel({ onSign }: { onSign: (sig: string, fields: Record<string, string>) => void }) {
  const [sig, setSig] = useState('')
  const [loading, setLoading] = useState(false)
  const submit = async () => {
    if (!sig) { alert('Please add your signature'); return }
    setLoading(true)
    await onSign(sig, {})
    setLoading(false)
  }
  return (
    <div className="space-y-4">
      <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 max-h-48 overflow-y-auto leading-relaxed">
        <p className="font-semibold mb-2">Non-Disclosure Agreement</p>
        <p>This Non-Disclosure Agreement is entered into between you and the Company.</p><br/>
        <p><strong>1. Confidential Information.</strong> Employee agrees to keep confidential all proprietary information, trade secrets, business strategies, customer data, and technical information.</p><br/>
        <p><strong>2. Non-Disclosure.</strong> Employee shall not disclose Confidential Information to third parties without prior written consent.</p><br/>
        <p><strong>3. Duration.</strong> This obligation continues during employment and for two (2) years after separation.</p><br/>
        <p><strong>4. Return of Information.</strong> Upon termination, Employee shall return all materials containing Confidential Information.</p><br/>
        <p>By signing below, you acknowledge you have read and agree to be bound by this NDA.</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Signature</label>
        <SignatureCanvas onSave={setSig} />
        {sig && <p className="text-xs text-green-600 mt-1">Signature captured</p>}
      </div>
      <button onClick={submit} disabled={loading || !sig} className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50">
        {loading ? 'Signing...' : 'I agree to the NDA → Sign'}
      </button>
    </div>
  )
}

function DirectDepositPanel({ onSign }: { onSign: (sig: string, fields: Record<string, string>) => void }) {
  const [fields, setFields] = useState({ routing_number: '', account_number: '', account_type: 'checking' })
  const [sig, setSig] = useState('')
  const [loading, setLoading] = useState(false)
  const submit = async () => {
    if (!fields.routing_number || !fields.account_number) { alert('Please fill in all banking fields'); return }
    if (!sig) { alert('Please add your signature'); return }
    setLoading(true)
    await onSign(sig, fields)
    setLoading(false)
  }
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Routing Number</label>
          <input type="text" value={fields.routing_number} onChange={(e) => setFields({ ...fields, routing_number: e.target.value })} placeholder="9-digit routing number" className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
          <input type="text" value={fields.account_number} onChange={(e) => setFields({ ...fields, account_number: e.target.value })} placeholder="Account number" className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Account Type</label>
          <select value={fields.account_type} onChange={(e) => setFields({ ...fields, account_type: e.target.value })} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
            <option value="checking">Checking</option>
            <option value="savings">Savings</option>
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Authorization Signature</label>
        <SignatureCanvas onSave={setSig} />
        {sig && <p className="text-xs text-green-600 mt-1">Signature captured</p>}
      </div>
      <button onClick={submit} disabled={loading || !sig || !fields.routing_number || !fields.account_number} className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50">
        {loading ? 'Submitting...' : 'Authorize Direct Deposit → Sign'}
      </button>
    </div>
  )
}

function BenefitsPanel({ onSign }: { onSign: (sig: string, fields: Record<string, string>) => void }) {
  const [fields, setFields] = useState({ health_plan: 'single', dental: 'yes', retirement_pct: '3', emergency_contact_name: '', emergency_contact_phone: '' })
  const [loading, setLoading] = useState(false)
  const submit = async () => {
    if (!fields.emergency_contact_name || !fields.emergency_contact_phone) { alert('Please fill in emergency contact information'); return }
    setLoading(true)
    await onSign('', fields)
    setLoading(false)
  }
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Health Insurance Plan</label>
        <div className="grid grid-cols-3 gap-2">
          {[{ value: 'single', label: 'Individual', icon: '👤' }, { value: 'family', label: 'Family', icon: '👨‍👩‍👧' }, { value: 'waive', label: 'Waive', icon: '✗' }].map((opt) => (
            <button key={opt.value} type="button" onClick={() => setFields({ ...fields, health_plan: opt.value })} className={`p-3 rounded-xl border text-center transition-all ${fields.health_plan === opt.value ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200'}`}>
              <div className="text-xl mb-1">{opt.icon}</div>
              <div className="text-xs font-medium text-gray-700">{opt.label}</div>
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Dental Coverage</label>
        <div className="flex gap-3">
          {['yes', 'no'].map((opt) => (
            <button key={opt} type="button" onClick={() => setFields({ ...fields, dental: opt })} className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${fields.dental === opt ? 'border-indigo-400 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600'}`}>
              {opt === 'yes' ? 'Enroll in Dental' : 'Waive Dental'}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">401(k) Contribution: <span className="text-indigo-600 font-semibold">{fields.retirement_pct}%</span></label>
        <input type="range" min="0" max="20" step="1" value={fields.retirement_pct} onChange={(e) => setFields({ ...fields, retirement_pct: e.target.value })} className="w-full accent-indigo-600" />
        <div className="flex justify-between text-xs text-gray-400 mt-1"><span>0%</span><span>10%</span><span>20%</span></div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact Name</label>
        <input type="text" value={fields.emergency_contact_name} onChange={(e) => setFields({ ...fields, emergency_contact_name: e.target.value })} placeholder="Jane Doe" className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact Phone</label>
        <input type="tel" value={fields.emergency_contact_phone} onChange={(e) => setFields({ ...fields, emergency_contact_phone: e.target.value })} placeholder="(555) 555-5555" className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <button onClick={submit} disabled={loading || !fields.emergency_contact_name || !fields.emergency_contact_phone} className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50">
        {loading ? 'Submitting...' : 'Submit Benefits Enrollment →'}
      </button>
    </div>
  )
}

function ITPolicyPanel({ onSign }: { onSign: (sig: string, fields: Record<string, string>) => void }) {
  const [agreed, setAgreed] = useState(false)
  const [sig, setSig] = useState('')
  const [loading, setLoading] = useState(false)
  const submit = async () => {
    if (!agreed) { alert('Please check the acknowledgment box'); return }
    if (!sig) { alert('Please add your signature'); return }
    setLoading(true)
    await onSign(sig, { agreed: 'true' })
    setLoading(false)
  }
  return (
    <div className="space-y-4">
      <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 max-h-48 overflow-y-auto leading-relaxed">
        <p className="font-semibold mb-2">IT & Acceptable Use Policy</p>
        <p><strong>1. Authorized Use.</strong> Company IT resources are for legitimate business purposes. Limited personal use is permitted when it does not interfere with work.</p><br/>
        <p><strong>2. Password Security.</strong> Use strong, unique passwords and never share credentials. MFA is required where available.</p><br/>
        <p><strong>3. Data Protection.</strong> Confidential data must not be stored on personal devices or unapproved cloud services.</p><br/>
        <p><strong>4. Prohibited Activities.</strong> No illegal activities, harassment, unauthorized access, or unlicensed software installation.</p><br/>
        <p><strong>5. Monitoring.</strong> The company may monitor use of IT resources. No expectation of privacy on company systems.</p><br/>
        <p>Violation may result in disciplinary action including termination.</p>
      </div>
      <label className="flex items-start gap-3 cursor-pointer">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 w-4 h-4 accent-indigo-600" />
        <span className="text-sm text-gray-700">I have read and agree to the IT & Acceptable Use Policy</span>
      </label>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Signature</label>
        <SignatureCanvas onSave={setSig} />
        {sig && <p className="text-xs text-green-600 mt-1">Signature captured</p>}
      </div>
      <button onClick={submit} disabled={loading || !sig || !agreed} className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50">
        {loading ? 'Signing...' : 'I acknowledge this policy → Sign'}
      </button>
    </div>
  )
}

function Confetti() {
  const colors = ['#6366f1', '#22c55e', '#f59e0b', '#ec4899', '#06b6d4']
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {Array.from({ length: 40 }).map((_, i) => (
        <div key={i} className="absolute w-2.5 h-2.5 rounded-sm animate-bounce" style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 40}%`, backgroundColor: colors[i % colors.length], animationDelay: `${Math.random() * 2}s`, animationDuration: `${1 + Math.random() * 2}s` }} />
      ))}
    </div>
  )
}

export default function OnboardTokenPage() {
  const params = useParams()
  const token = params?.token as string
  const [packet, setPacket] = useState<OnboardingPacket | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openDoc, setOpenDoc] = useState<string | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)

  const fetchPacket = useCallback(async () => {
    try {
      const res = await fetch(`/api/v1/onboard/${token}`)
      if (!res.ok) { const d = await res.json(); setError(d.error || 'Packet not found'); return }
      const data = await res.json()
      setPacket(data.packet)
    } catch { setError('Failed to load onboarding packet') } finally { setLoading(false) }
  }, [token])

  useEffect(() => { fetchPacket() }, [fetchPacket])

  const handleSign = async (docType: DocumentType, signatureData: string, employeeFields: Record<string, string>) => {
    const res = await fetch(`/api/v1/onboard/${token}/sign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentType: docType, signatureData, employeeFields }),
    })
    if (res.ok) {
      const data = await res.json()
      setOpenDoc(null)
      await fetchPacket()
      if (data.allSigned) { setShowConfetti(true); setTimeout(() => setShowConfetti(false), 4000) }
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
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Packet not found</h1>
        <p className="text-gray-600">{error || 'This onboarding link may be invalid or expired.'}</p>
      </div>
    </div>
  )

  const signedCount = packet.documents.filter((d) => d.signed_at).length
  const totalCount = packet.documents.length
  const allSigned = signedCount === totalCount && totalCount > 0
  const progressPct = totalCount > 0 ? (signedCount / totalCount) * 100 : 0

  if (allSigned) return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4 text-center">
      {showConfetti && <Confetti />}
      <div className="text-6xl mb-6">🎉</div>
      <h1 className="text-4xl font-bold text-gray-900 mb-4">You're all done!</h1>
      <p className="text-xl text-gray-600 mb-3">All documents signed. Your HR team has been notified.</p>
      {packet.start_date && <p className="text-lg text-indigo-600 font-medium">See you on {packet.start_date}! 🙌</p>}
      <div className="mt-8 bg-green-50 border border-green-200 rounded-2xl px-8 py-6 max-w-sm">
        <div className="text-3xl mb-2">✅</div>
        <p className="text-green-800 font-medium">Onboarding complete</p>
        <p className="text-green-700 text-sm mt-1">{signedCount} of {totalCount} documents signed</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {showConfetti && <Confetti />}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-6 text-center">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <span className="text-white font-bold">O</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">Welcome, {packet.employee_name}!</h1>
          <p className="text-gray-500 text-sm mt-1">Complete your onboarding as {packet.role_title}{packet.start_date ? ` · Starting ${packet.start_date}` : ''}</p>
        </div>
      </div>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-gray-900">{signedCount} of {totalCount} documents signed</span>
            <span className="text-sm text-gray-500">{Math.round(progressPct)}%</span>
          </div>
          <div className="bg-gray-200 rounded-full h-2.5">
            <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }}></div>
          </div>
        </div>
        <div className="space-y-4">
          {packet.documents.map((doc: Document) => {
            const isSigned = !!doc.signed_at
            const isOpen = openDoc === doc.id
            return (
              <div key={doc.id} className={`bg-white rounded-2xl border transition-all ${isSigned ? 'border-green-200' : isOpen ? 'border-indigo-300' : 'border-gray-200'}`}>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${isSigned ? 'bg-green-100' : 'bg-gray-100'}`}>
                        {isSigned ? '✅' : DOCUMENT_ICONS[doc.type as DocumentType]}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 text-sm">{doc.label}</div>
                        {isSigned ? (
                          <div className="text-xs text-green-600 mt-0.5">Signed {new Date(doc.signed_at!).toLocaleString()}</div>
                        ) : (
                          <div className="text-xs text-gray-500 mt-0.5">Unsigned — action required</div>
                        )}
                      </div>
                    </div>
                    {!isSigned && (
                      <button onClick={() => setOpenDoc(isOpen ? null : doc.id)} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${isOpen ? 'bg-gray-100 text-gray-700' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                        {isOpen ? 'Collapse' : 'Sign Now →'}
                      </button>
                    )}
                  </div>
                </div>
                {isOpen && !isSigned && (
                  <div className="border-t border-gray-100 p-5">
                    {doc.type === 'offer_letter' && <OfferLetterPanel employeeName={packet.employee_name} onSign={(sig, fields) => handleSign('offer_letter', sig, fields)} />}
                    {doc.type === 'nda' && <NDAPanel onSign={(sig, fields) => handleSign('nda', sig, fields)} />}
                    {doc.type === 'direct_deposit' && <DirectDepositPanel onSign={(sig, fields) => handleSign('direct_deposit', sig, fields)} />}
                    {doc.type === 'benefits_enrollment' && <BenefitsPanel onSign={(sig, fields) => handleSign('benefits_enrollment', sig, fields)} />}
                    {doc.type === 'it_policy' && <ITPolicyPanel onSign={(sig, fields) => handleSign('it_policy', sig, fields)} />}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <div className="mt-6 text-center text-xs text-gray-400">Your signatures are securely stored. Bookmark this page to return later.</div>
      </div>
    </div>
  )
}
