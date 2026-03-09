'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { ROLE_LABELS, getInitials, formatDate } from '@/types'
import { Loader2, Check } from 'lucide-react'

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-violet-100 text-violet-700',
  gestor: 'bg-amber-100 text-amber-700',
  colaborador: 'bg-zinc-100 text-zinc-700',
}

export default function PerfilPage() {
  const { profile, refresh } = useAuth()
  const [name, setName] = useState(profile?.name || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !profile) return
    setSaving(true)
    const { error } = await supabase.from('profiles').update({ name: name.trim() }).eq('id', profile.id)
    if (error) { setError('Erro ao salvar.') }
    else { setSaved(true); setTimeout(() => setSaved(false), 2000); await refresh() }
    setSaving(false)
  }

  if (!profile) return null

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Meu Perfil</h1>
        <p className="text-zinc-500 text-sm mt-1">Gerencie suas informações</p>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center text-white text-xl font-bold">
            {getInitials(profile.name)}
          </div>
          <div>
            <h2 className="text-lg font-bold">{profile.name}</h2>
            <p className="text-zinc-500 text-sm">{profile.email}</p>
            <span className={`badge mt-1 ${ROLE_COLORS[profile.role]}`}>{ROLE_LABELS[profile.role]}</span>
          </div>
        </div>

        {error && <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <h3 className="font-semibold">Editar Informações</h3>
          <div>
            <label className="label">Nome</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div>
            <label className="label">E-mail</label>
            <input className="input" value={profile.email} disabled />
            <p className="text-xs text-zinc-400 mt-1">O e-mail não pode ser alterado.</p>
          </div>
          <button type="submit" className="btn-primary" disabled={saving || saved}>
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Salvando...</>
              : saved ? <><Check className="w-4 h-4" />Salvo!</>
              : 'Salvar Alterações'}
          </button>
        </form>
      </div>

      <p className="text-xs text-zinc-400">Membro desde {formatDate(profile.created_at)}</p>
    </div>
  )
}
