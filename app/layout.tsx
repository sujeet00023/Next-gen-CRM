
import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from '@/components/Themeprovider'

export const metadata: Metadata = {
  title: 'Next-G-CRM – Multi-Tenant SaaS CRM',
  description: 'Modern CRM with multi-tenant architecture, RBAC, and billing.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="mesh-bg">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}