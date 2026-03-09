'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { CheckSquare, Eye, EyeOff, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { profile, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loading && profile) router.replace('/dashboard')
  }, [profile, loading])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })

    if (error) {
      setError('E-mail ou senha incorretos.')
      setSubmitting(false)
    }
    // AuthContext will detect session change and redirect
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex">
      {/* Left */}
      <div className="hidden lg:flex lg:w-1/2 bg-zinc-900 p-12 flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
            <CheckSquare className="w-5 h-5 text-zinc-900" />
          </div>
          <span className="text-white text-xl font-bold">TeamTasks</span>
        </div>
        <div>
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Organize sua equipe.<br />
            <span className="text-zinc-400">Entregue mais.</span>
          </h1>
          <p className="text-zinc-400 text-lg">Gerencie tarefas e colabore com seu time em um só lugar.</p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[['10k+', 'Tarefas'], ['500+', 'Equipes'], ['99.9%', 'Uptime']].map(([v, l]) => (
            <div key={l} className="bg-white/10 rounded-2xl p-4">
              <div className="text-2xl font-bold text-white">{v}</div>
              <div className="text-zinc-400 text-xs mt-1">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-zinc-900 rounded-xl flex items-center justify-center">
              <CheckSquare className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold">TeamTasks</span>
          </div>

          <h2 className="text-2xl font-bold mb-1">Bem-vindo de volta</h2>
          <p className="text-zinc-500 text-sm mb-8">Entre na sua conta para continuar</p>

          {error && (
            <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label">E-mail</label>
              <input type="email" className="input" placeholder="seu@email.com"
                value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <label className="label mb-0">Senha</label>
                <Link href="/recuperar-senha" className="text-xs text-zinc-500 hover:text-zinc-900">Esqueceu?</Link>
              </div>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className="input pr-10"
                  placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full py-3" disabled={submitting}>
              {submitting ? <><Loader2 className="w-4 h-4 animate-spin" />Entrando...</> : 'Entrar'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Não tem conta?{' '}
            <Link href="/cadastro" className="font-semibold text-zinc-900 hover:underline">Criar conta</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
