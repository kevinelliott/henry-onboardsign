'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { getSupabase } from '@/lib/supabase'
import { OnboardingPacket } from '@/lib/types'

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: 'bg-gray-100 text-gray-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    complete: 'bg-green-100 text-green-700',
    expired: 'bg-red-100 text-red-700',
  }
  const labels: Record<string, string> = {
    pending: 'Pending',
    in_progress: 'In Progress',
    complete: '✓ Complete',
    expired: 'Expired',
  }
  return (
    <span className={`px-2 py-1 rounded-md text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
      {labels[status] || status}
    </span>
  )
}

function PacketModal({ packet, onClose, onRelease }: {
  packet: OnboardingPacket
  onClose: () => void
  onRelease: (id: string) => void
}) {
  const [releasing, setReleasing] = useState(false)
  const handleRelease = async () => {
    setReleasing(true)
    await onRelease(packet.id)
    setReleasing(false)
  }
  const signedCount = packet.documents.filter((d) => d.signed_at).length
  const totalCount = packet.documents.length
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{packet.employee_name}</h2>
            <p className="text-gray-500 text-sm">{packet.role_title} · Starts {packet.start_date || 'TBD'}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-gray-900">{signedCount}/{totalCount}</div>
            <div className="text-sm text-gray-500">Documents signed</div>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-sm font-medium text-gray-700 mb-1">IT Credentials</div>
            <div className={`text-sm font-semibold ${packet.it_credentials_released ? 'text-green-600' : 'text-gray-400'}`}>
              {packet.it_credentials_released ? '🔓 Released' : '🔒 Locked'}
            </div>
          </div>
        </div>
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Documents</h3>
          <div className="space-y-2">
            {packet.documents.map((doc) => (
              <div key={doc.id} className={`flex items-center justify-between p-3 rounded-lg border ${doc.signed_at ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-white'}`}>
                <div className="flex items-center gap-2">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${doc.signed_at ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                    {doc.signed_at ? '✓' : '○'}
                  </span>
                  <span className="text-sm font-medium text-gray-900">{doc.label}</span>
                </div>
                {doc.signed_at && <span className="text-xs text-gray-500">{new Date(doc.signed_at).toLocaleString()}</span>}
              </div>
            ))}
          </div>
        </div>
        <div className="mb-4">
          <div className="text-sm text-gray-500 mb-1">Email</div>
          <div className="text-sm font-medium text-gray-900">{packet.employee_email}</div>
        </div>
        <div className="mb-6">
          <div className="text-sm text-gray-500 mb-1">Signing link</div>
          <div className="flex items-center gap-2">
            <code className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-700 flex-1 truncate">
              {typeof window !== 'undefined' ? window.location.origin : ''}/onboard/{packet.token}
            </code>
            <button onClick={() => navigator.clipboard.writeText(`${window.location.origin}/onboard/${packet.token}`)} className="text-xs bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700 transition-colors">
              Copy
            </button>
          </div>
        </div>
        {packet.status === 'complete' && !packet.it_credentials_released && (
          <button onClick={handleRelease} disabled={releasing} className="w-full bg-green-600 text-white font-semibold py-3 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50">
            {releasing ? 'Releasing...' : '🔓 Release IT Credentials'}
          </button>
        )}
        {packet.it_credentials_released && (
          <div className="text-center py-3 bg-green-50 border border-green-200 rounded-xl">
            <span className="text-green-700 font-medium text-sm">✓ IT Credentials have been released</span>
          </div>
        )}
        {packet.status !== 'complete' && !packet.it_credentials_released && (
          <div className="text-center py-3 bg-gray-50 border border-gray-200 rounded-xl">
            <span className="text-gray-500 text-sm">🔒 IT credentials locked until all documents are signed</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [packets, setPackets] = useState<OnboardingPacket[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ email?: string } | null>(null)
  const [selectedPacket, setSelectedPacket] = useState<OnboardingPacket | null>(null)

  const fetchPackets = useCallback(async () => {
    const res = await fetch('/api/v1/packets')
    if (res.ok) {
      const data = await res.json()
      setPackets(data.packets || [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    const supabase = getSupabase()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        window.location.href = '/login'
      } else {
        setUser({ email: data.user.email })
        fetchPackets()
      }
    })
  }, [fetchPackets])

  const handleRelease = async (id: string) => {
    const res = await fetch(`/api/v1/packets/${id}/release-credentials`, { method: 'POST' })
    if (res.ok) {
      fetchPackets()
      setSelectedPacket((prev) => prev ? { ...prev, it_credentials_released: true } : null)
    }
  }

  const stats = {
    total: packets.length,
    pending: packets.filter((p) => p.status === 'pending').length,
    complete: packets.filter((p) => p.status === 'complete').length,
    released: packets.filter((p) => p.it_credentials_released).length,
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-gray-500 text-sm">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">O</span>
            </div>
            <span className="font-bold text-gray-900">OnboardSign</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{user?.email}</span>
            <button onClick={() => { getSupabase().auth.signOut(); window.location.href = '/' }} className="text-sm text-gray-500 hover:text-gray-700">Sign out</button>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Onboarding Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Track and manage employee onboarding packets</p>
          </div>
          <Link href="/new" className="bg-indigo-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors flex items-center gap-2">
            + Create Onboarding Packet
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Packets', value: stats.total, color: 'text-gray-900' },
            { label: 'Pending', value: stats.pending, color: 'text-yellow-600' },
            { label: 'Complete', value: stats.complete, color: 'text-green-600' },
            { label: 'IT Released', value: stats.released, color: 'text-indigo-600' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className={`text-3xl font-bold mb-1 ${stat.color}`}>{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {packets.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-4">📋</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No packets yet</h3>
              <p className="text-gray-500 text-sm mb-6">Create your first onboarding packet to get started.</p>
              <Link href="/new" className="bg-indigo-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors inline-block">Create First Packet</Link>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Employee</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Start Date</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Docs Signed</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">IT</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Created</th>
                </tr>
              </thead>
              <tbody>
                {packets.map((packet) => {
                  const signed = packet.documents.filter((d) => d.signed_at).length
                  const total = packet.documents.length
                  return (
                    <tr key={packet.id} className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => setSelectedPacket(packet)}>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900 text-sm">{packet.employee_name}</div>
                        <div className="text-xs text-gray-400">{packet.employee_email}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{packet.role_title}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{packet.start_date || '—'}</td>
                      <td className="px-6 py-4"><StatusBadge status={packet.status} /></td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-1.5 w-16">
                            <div className="bg-indigo-600 h-1.5 rounded-full transition-all" style={{ width: total > 0 ? `${(signed / total) * 100}%` : '0%' }}></div>
                          </div>
                          <span className="text-xs text-gray-600 font-medium">{signed}/{total}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4"><span className={`text-sm ${packet.it_credentials_released ? 'text-green-600' : 'text-gray-400'}`}>{packet.it_credentials_released ? '🔓' : '🔒'}</span></td>
                      <td className="px-6 py-4 text-xs text-gray-400">{new Date(packet.created_at).toLocaleDateString()}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
      {selectedPacket && (
        <PacketModal packet={selectedPacket} onClose={() => setSelectedPacket(null)} onRelease={handleRelease} />
      )}
    </div>
  )
}
