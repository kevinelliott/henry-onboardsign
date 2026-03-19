'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function DemoPage() {
  const router = useRouter()
  const [creating, setCreating] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const createDemo = async () => {
      try {
        // Calculate next Monday
        const today = new Date()
        const daysUntilMonday = (8 - today.getDay()) % 7 || 7
        const nextMonday = new Date(today)
        nextMonday.setDate(today.getDate() + daysUntilMonday)
        const startDate = nextMonday.toISOString().split('T')[0]

        const res = await fetch('/api/v1/onboard/demo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            employee_name: 'Alex Chen',
            employee_email: 'alex.chen@example.com',
            role_title: 'Software Engineer',
            start_date: startDate,
            documents: ['offer_letter', 'nda', 'direct_deposit', 'benefits_enrollment', 'it_policy'],
          }),
        })

        if (!res.ok) throw new Error('Failed to create demo')
        const data = await res.json()
        router.replace(`/onboard/${data.token}`)
      } catch (err) {
        setError('Could not create demo packet. Please try again.')
        setCreating(false)
      }
    }
    createDemo()
  }, [router])

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-4xl mb-4">😬</div>
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600 font-medium">Setting up demo for Alex Chen...</p>
        <p className="text-gray-400 text-sm mt-1">Software Engineer · All 5 docs</p>
      </div>
    </div>
  )
}
