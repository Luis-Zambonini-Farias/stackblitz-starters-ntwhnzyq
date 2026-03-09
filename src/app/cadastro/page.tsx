'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { CheckSquare, Eye, EyeOff, Loader2 } from 'lucide-react'

export default function CadastroPage() {
  const router = useRouter()
  const { profile, loading } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!loading && profile) router.replace('/dashboard')
  }, [profile, loading])

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 6) { setError('Senha deve ter pelo menos 6 caracteres.'); return }
    setSubmitting(true)
    setError('')

    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { name: name.trim() } }
    })

    if (error) {
      setError(error.message.includes('already') ? 'Este e-mail já está cadastrado.' : 'Erro ao criar conta. Tente novamente.')
      setSubmitting(false)
      return
    }

    if (data.user) {
      // Create profile immediately
      await supabase.from('profiles').upsert({
        id: data.user.id,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: 'colaborador',
      })
      setSuccess(true)
    }
    setSubmitting(false)
  }

  if (success) return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <CheckSquare className="w-8 h-8 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Conta criada!</h2>
        <p className="text-zinc-500 mb-6">Verifique seu e-mail para confirmar a conta, depois faça login.</p>
        <Link href="/login" className="btn-primary">Ir para o login</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-zinc-900 rounded-xl flex items-center justify-center">
            <CheckSquare className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold">TeamTasks</span>
        </div>

        <h2 className="text-2xl font-bold mb-1">Criar conta</h2>
        <p className="text-zinc-500 text-sm mb-8">Preencha para criar sua conta</p>

        {error && <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>}

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="label">Nome</label>
            <input className="input" placeholder="Seu nome completo" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div>
            <label className="label">E-mail</label>
            <input type="email" className="input" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Senha</label>
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} className="input pr-10"
                placeholder="Mínimo 6 caracteres" value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button type="submit" className="btn-primary w-full py-3" disabled={submitting}>
            {submitting ? <><Loader2 className="w-4 h-4 animate-spin" />Criando...</> : 'Criar conta'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          Já tem conta?{' '}
          <Link href="/login" className="font-semibold text-zinc-900 hover:underline">Fazer login</Link>
        </p>
      </div>
    </div>
  )
}
