'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { STATUS_LABELS, PRIORITY_LABELS, getStatusColor, getPriorityColor, getInitials, formatDate, timeAgo, getRecurrenceLabel, type TaskRecurrence } from '@/types'
import { ArrowLeft, Calendar, User, Clock, Loader2, Send, RefreshCw } from 'lucide-react'

const ACTIVITY_LABELS: Record<string, string> = {
  comment: 'comentou', status_change: 'alterou o status',
  assignment: 'atribuiu a tarefa', creation: 'criou a tarefa', edit: 'editou'
}

export default function TarefaDetailPage() {
  const { id } = useParams()
  const { profile } = useAuth()
  const router = useRouter()
  const [task, setTask] = useState<any>(null)
  const [activities, setActivities] = useState<any[]>([])
  const [profiles, setProfiles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [comment, setComment] = useState('')
  const [status, setStatus] = useState('')
  const [assignedTo, setAssignedTo] = useState('')

  useEffect(() => { if (profile) load() }, [profile, id])

  async function load() {
    const [{ data: t }, { data: acts }, { data: profs }] = await Promise.all([
      supabase.from('tasks').select('*, creator:profiles!created_by(*), assignee:profiles!assigned_to(*)').eq('id', id).single(),
      supabase.from('task_activities').select('*, user:profiles(name)').eq('task_id', id).order('created_at'),
      supabase.from('profiles').select('id, name').order('name'),
    ])
    if (!t) { router.push('/tarefas'); return }
    setTask(t)
    setStatus(t.status)
    setAssignedTo(t.assigned_to || '')
    setActivities(acts || [])
    setProfiles(profs || [])
    setLoading(false)
  }

  const canEdit = profile && (
    profile.role === 'admin' ||
    (profile.role === 'gestor' && task?.created_by === profile.id) ||
    task?.assigned_to === profile.id
  )
  const canAssign = profile?.role === 'admin' || profile?.role === 'gestor'

  async function handleUpdate() {
    setSaving(true)
    const updates: any = { updated_at: new Date().toISOString() }
    const logs: any[] = []

    if (status !== task.status) {
      updates.status = status
      logs.push({ task_id: id, user_id: profile!.id, type: 'status_change', metadata: { from: task.status, to: status } })
    }
    if (assignedTo !== (task.assigned_to || '')) {
      updates.assigned_to = assignedTo || null
      logs.push({ task_id: id, user_id: profile!.id, type: 'assignment' })
    }

    await supabase.from('tasks').update(updates).eq('id', id)
    if (logs.length) await supabase.from('task_activities').insert(logs)
    setSaving(false)
    load()
  }

  async function handleComment(e: React.FormEvent) {
    e.preventDefault()
    if (!comment.trim()) return
    await supabase.from('task_activities').insert({
      task_id: id, user_id: profile!.id, type: 'comment', content: comment.trim()
    })
    setComment('')
    load()
  }

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-6 h-6 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const recurrenceLabel = task.recurrence && task.recurrence !== 'none'
    ? getRecurrenceLabel(task.recurrence as TaskRecurrence, task.recurrence_day)
    : null

  return (
    <div className="space-y-6 max-w-4xl">
      <Link href="/tarefas" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft className="w-4 h-4" />Voltar para tarefas
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h1 className="text-xl font-bold leading-tight">{task.title}</h1>
              {canEdit && (
                <Link href={'/tarefas/' + id + '/editar'} className="btn-secondary flex-shrink-0">Editar</Link>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              <span className={'badge ' + getStatusColor(task.status)}>{STATUS_LABELS[task.status]}</span>
              <span className={'badge ' + getPriorityColor(task.priority)}>{PRIORITY_LABELS[task.priority]}</span>
              {recurrenceLabel && (
                <span className="badge bg-purple-100 text-purple-700 flex items-center gap-1">
                  <RefreshCw className="w-3 h-3" />{recurrenceLabel}
                </span>
              )}
            </div>
            {task.description
              ? <p className="text-zinc-700 text-sm leading-relaxed whitespace-pre-wrap">{task.description}</p>
              : <p className="text-zinc-400 text-sm italic">Sem descrição</p>}
          </div>

          {canEdit && (
            <div className="card p-4">
              <h3 className="font-semibold mb-4">Atualizar Tarefa</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={status} onChange={e => setStatus(e.target.value)}>
                    {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                {canAssign && (
                  <div>
                    <label className="label">Responsável</label>
                    <select className="input" value={assignedTo} onChange={e => setAssignedTo(e.target.value)}>
                      <option value="">Não atribuído</option>
                      {profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                )}
              </div>
              <button onClick={handleUpdate} className="btn-primary mt-3" disabled={saving}>
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Salvando...</> : 'Salvar Alterações'}
              </button>
            </div>
          )}

          {/* Activity */}
          <div className="card">
            <div className="p-4 border-b border-zinc-100">
              <h3 className="font-semibold">Histórico & Comentários</h3>
            </div>
            <div className="p-4 space-y-4">
              {activities.map(a => (
                <div key={a.id} className="flex gap-3">
                  <div className="w-7 h-7 bg-zinc-800 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                    {getInitials(a.user?.name || 'U')}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium">{a.user?.name}</span>
                      <span className="text-xs text-zinc-500">{ACTIVITY_LABELS[a.type] || a.type}</span>
                      {a.metadata?.from && a.metadata?.to && (
                        <span className="text-xs bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full font-mono">
                          {STATUS_LABELS[a.metadata.from]} → {STATUS_LABELS[a.metadata.to]}
                        </span>
                      )}
                    </div>
                    {a.content && <p className="text-sm text-zinc-700 mt-1 bg-zinc-50 rounded-xl px-3 py-2">{a.content}</p>}
                    <p className="text-xs text-zinc-400 mt-1">{timeAgo(a.created_at)}</p>
                  </div>
                </div>
              ))}
              <form onSubmit={handleComment} className="flex gap-2 pt-2 border-t border-zinc-100">
                <textarea className="input flex-1 resize-none" rows={2}
                  placeholder="Adicionar comentário..." value={comment}
                  onChange={e => setComment(e.target.value)} />
                <button type="submit" className="btn-primary self-end" disabled={!comment.trim()}>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-4 space-y-4">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Detalhes</h3>
            <div>
              <label className="label">Criador</label>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-zinc-800 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {getInitials(task.creator?.name || 'U')}
                </div>
                <span className="text-sm">{task.creator?.name}</span>
              </div>
            </div>
            <div>
              <label className="label">Responsável</label>
              {task.assignee ? (
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-zinc-800 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {getInitials(task.assignee.name)}
                  </div>
                  <span className="text-sm">{task.assignee.name}</span>
                </div>
              ) : <span className="text-sm text-zinc-400 flex items-center gap-1"><User className="w-3 h-3" />Não atribuído</span>}
            </div>
            {task.due_date && (
              <div>
                <label className="label">Prazo</label>
                <span className="text-sm flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-zinc-400" />{formatDate(task.due_date)}</span>
              </div>
            )}
            {recurrenceLabel && (
              <div>
                <label className="label">Repetição</label>
                <span className="text-sm flex items-center gap-1.5 text-purple-700"><RefreshCw className="w-3.5 h-3.5" />{recurrenceLabel}</span>
              </div>
            )}
            <div>
              <label className="label">Criado em</label>
              <span className="text-sm flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-zinc-400" />{formatDate(task.created_at)}</span>
            </div>
            <div>
              <label className="label">Atualizado</label>
              <span className="text-sm text-zinc-600">{timeAgo(task.updated_at)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
