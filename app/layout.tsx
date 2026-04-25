import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'NexCRM – Multi-Tenant SaaS CRM',
  description: 'Modern CRM with multi-tenant architecture, RBAC, and billing.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="mesh-bg">{children}</body>
    </html>
  )
}
