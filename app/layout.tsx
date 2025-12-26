import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Dental AI Assistant',
  description: 'AI-powered dental assistant for patient care and practice management',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
