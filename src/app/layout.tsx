import type { Metadata } from 'next'
import { DM_Sans } from 'next/font/google'
import { AuthProvider } from '@/lib/AuthContext'
import './globals.css'

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' })

export const metadata: Metadata = {
  title: 'TeamTasks — Gestão de Equipe',
  description: 'Gerencie tarefas e colabore com sua equipe',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={dmSans.variable}>
      <body className="font-sans antialiased bg-zinc-50 text-zinc-900">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
