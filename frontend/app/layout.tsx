import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '../lib/auth'
import { SessionTimeoutWrapper } from '../components/SessionTimeoutWrapper'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI Recruitment Platform',
  description: 'AI-powered recruitment platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <SessionTimeoutWrapper>
            {children}
          </SessionTimeoutWrapper>
        </AuthProvider>
      </body>
    </html>
  )
}