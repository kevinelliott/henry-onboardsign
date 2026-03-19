import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'OnboardSign — Employee Onboarding Done Right',
  description: 'Send your new hire a single link. They sign everything in one sitting. IT credentials only released when all docs are complete.',
  openGraph: {
    title: 'OnboardSign — Onboarding paperwork done in hours, not days',
    description: 'HR creates onboarding packets → new hires sign everything at one link → credentials released when complete.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900 antialiased font-sans">
        {children}
      </body>
    </html>
  )
}
