'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { CheckSquare, ArrowLeft, Loader2, Mail } from 'lucide-react'

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleReset(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/atualizar-senha`,
    })
    if (error) setError('Erro ao enviar e-mail. Tente novamente.')
    else setSent(true)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-zinc-900 rounded-xl flex items-center justify-center">
            <CheckSquare className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold">TeamTasks</span>
        </div>

        {sent ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-sky-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-sky-600" />
            </div>
            <h2 className="text-2xl font-bold mb-2">E-mail enviado!</h2>
            <p className="text-zinc-500 mb-6">Verifique sua caixa de entrada e siga o link.</p>
            <Link href="/login" className="btn-secondary inline-flex"><ArrowLeft className="w-4 h-4" />Voltar ao login</Link>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold mb-1">Recuperar senha</h2>
            <p className="text-zinc-500 text-sm mb-8">Enviaremos um link para redefinir sua senha.</p>
            {error && <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>}
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="label">E-mail</label>
                <input type="email" className="input" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <button type="submit" className="btn-primary w-full py-3" disabled={loading}>
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Enviando...</> : 'Enviar link'}
              </button>
            </form>
            <div className="mt-6 text-center">
              <Link href="/login" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900">
                <ArrowLeft className="w-4 h-4" />Voltar ao login
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
