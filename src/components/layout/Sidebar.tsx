'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/AuthContext'
import { ROLE_LABELS, getInitials } from '@/types'
import { CheckSquare, LayoutDashboard, ListTodo, Users, User, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'gestor', 'colaborador'] },
  { href: '/tarefas', label: 'Tarefas', icon: ListTodo, roles: ['admin', 'gestor', 'colaborador'] },
  { href: '/usuarios', label: 'Usuários', icon: Users, roles: ['admin'] },
  { href: '/perfil', label: 'Meu Perfil', icon: User, roles: ['admin', 'gestor', 'colaborador'] },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { profile, signOut } = useAuth()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    await signOut()
    router.push('/login')
  }

  if (!profile) return null

  const nav = NAV.filter(n => n.roles.includes(profile.role))

  const Content = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-5 border-b border-zinc-200">
        <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center flex-shrink-0">
          <CheckSquare className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-lg">TeamTasks</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map(item => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link key={item.href} href={item.href}
              className={`nav-link ${active ? 'active' : ''}`}
              onClick={() => setOpen(false)}>
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 py-4 border-t border-zinc-200">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-8 h-8 bg-zinc-900 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {getInitials(profile.name)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{profile.name}</p>
            <p className="text-xs text-zinc-500">{ROLE_LABELS[profile.role]}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn-ghost w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700">
          <LogOut className="w-4 h-4" />Sair
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden lg:flex flex-col w-60 bg-white border-r border-zinc-200 flex-shrink-0">
        <Content />
      </aside>

      {/* Mobile topbar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-zinc-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-zinc-900 rounded-lg flex items-center justify-center">
            <CheckSquare className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold">TeamTasks</span>
        </div>
        <button onClick={() => setOpen(!open)} className="btn-ghost p-2">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <aside className="relative w-64 bg-white border-r border-zinc-200">
            <Content />
          </aside>
        </div>
      )}
    </>
  )
}
