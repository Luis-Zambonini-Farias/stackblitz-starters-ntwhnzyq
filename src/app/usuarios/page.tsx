'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { ROLE_LABELS, getInitials, formatDate, type UserRole } from '@/types'
import { Users, Loader2 } from 'lucide-react'

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-violet-100 text-violet-700',
  gestor: 'bg-amber-100 text-amber-700',
  colaborador: 'bg-zinc-100 text-zinc-700',
}

export default function UsuariosPage() {
  const { profile } = useAuth()
  const router = useRouter()
  const [profiles, setProfiles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [changing, setChanging] = useState<string | null>(null)

  useEffect(() => {
    if (!profile) return
    if (profile.role !== 'admin') { router.replace('/dashboard'); return }
    load()
  }, [profile])

  async function load() {
    const { data } = await supabase.from('profiles').select('*').order('name')
    setProfiles(data || [])
    setLoading(false)
  }

  async function changeRole(id: string, role: UserRole) {
    setChanging(id)
    await supabase.from('profiles').update({ role }).eq('id', id)
    setChanging(null)
    load()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Gerenciar Usuários</h1>
        <p className="text-zinc-500 text-sm mt-1">{profiles.length} usuários cadastrados</p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !profiles.length ? (
          <div className="text-center py-12">
            <Users className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
            <p className="text-zinc-500">Nenhum usuário</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Usuário</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden md:table-cell">E-mail</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Papel</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden lg:table-cell">Desde</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {profiles.map(p => (
                  <tr key={p.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-zinc-900 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {getInitials(p.name)}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{p.name}</p>
                          <p className="text-xs text-zinc-500 md:hidden">{p.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-sm text-zinc-600">{p.email}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${ROLE_COLORS[p.role]}`}>{ROLE_LABELS[p.role as UserRole]}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-xs text-zinc-500">{formatDate(p.created_at)}</span>
                    </td>
                    <td className="px-4 py-3">
                      {p.id !== profile?.id && (
                        changing === p.id ? <Loader2 className="w-4 h-4 animate-spin text-zinc-400" /> : (
                          <select
                            className="text-xs bg-transparent border border-zinc-200 rounded-lg px-2 py-1 text-zinc-600 cursor-pointer hover:border-zinc-300 focus:outline-none"
                            defaultValue={p.role}
                            onChange={e => changeRole(p.id, e.target.value as UserRole)}>
                            <option value="admin">Administrador</option>
                            <option value="gestor">Gestor</option>
                            <option value="colaborador">Colaborador</option>
                          </select>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
