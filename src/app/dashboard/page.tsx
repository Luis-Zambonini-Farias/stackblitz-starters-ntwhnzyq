'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { STATUS_LABELS, PRIORITY_LABELS, getStatusColor, getPriorityDot, getInitials, timeAgo } from '@/types'
import { ListTodo, CheckCircle2, Clock, AlertCircle, Plus, ArrowRight } from 'lucide-react'

export default function DashboardPage() {
  const { profile } = useAuth()
  const [stats, setStats] = useState({ total: 0, andamento: 0, concluidas: 0, urgentes: 0 })
  const [myTasks, setMyTasks] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])

  useEffect(() => {
    if (!profile) return
    loadData()
  }, [profile])

  async function loadData() {
    const [{ data: all }, { data: mine }, { data: acts }] = await Promise.all([
      supabase.from('tasks').select('id, status, priority'),
      supabase.from('tasks').select('id, title, status, priority, due_date')
        .eq('assigned_to', profile!.id).not('status', 'in', '("concluida","cancelada")').order('due_date').limit(5),
      supabase.from('task_activities').select('*, user:profiles(name), task:tasks(id,title)')
        .order('created_at', { ascending: false }).limit(10)
    ])

    if (all) {
      setStats({
        total: all.length,
        andamento: all.filter(t => t.status === 'em_andamento').length,
        concluidas: all.filter(t => t.status === 'concluida').length,
        urgentes: all.filter(t => t.priority === 'urgente' && t.status !== 'concluida').length,
      })
    }
    if (mine) setMyTasks(mine)
    if (acts) setActivities(acts)
  }

  const canCreate = profile?.role === 'admin' || profile?.role === 'gestor'

  const STATS = [
    { label: 'Total', value: stats.total, icon: ListTodo, bg: 'bg-zinc-100', color: 'text-zinc-700' },
    { label: 'Em Andamento', value: stats.andamento, icon: Clock, bg: 'bg-blue-50', color: 'text-blue-700' },
    { label: 'Concluídas', value: stats.concluidas, icon: CheckCircle2, bg: 'bg-emerald-50', color: 'text-emerald-700' },
    { label: 'Urgentes', value: stats.urgentes, icon: AlertCircle, bg: 'bg-red-50', color: 'text-red-700' },
  ]

  const ACTIVITY_LABELS: Record<string, string> = {
    comment: 'comentou em', status_change: 'atualizou o status de',
    assignment: 'atribuiu', creation: 'criou', edit: 'editou'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Olá, {profile?.name.split(' ')[0]} 👋</h1>
          <p className="text-zinc-500 text-sm mt-1">Aqui está o resumo de hoje</p>
        </div>
        {canCreate && (
          <Link href="/tarefas/nova" className="btn-primary hidden sm:inline-flex">
            <Plus className="w-4 h-4" />Nova Tarefa
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map(s => (
          <div key={s.label} className="card p-4">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${s.bg} ${s.color}`}>
              <s.icon className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-xs text-zinc-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* My Tasks */}
        <div className="card">
          <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
            <h2 className="font-semibold">Minhas Tarefas</h2>
            <Link href="/tarefas" className="text-xs text-zinc-500 hover:text-zinc-900 flex items-center gap-1">
              Ver todas <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="p-4 space-y-2">
            {!myTasks.length ? (
              <p className="text-sm text-zinc-400 text-center py-6">Nenhuma tarefa atribuída</p>
            ) : myTasks.map(task => (
              <Link key={task.id} href={`/tarefas/${task.id}`}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-50 transition-colors group">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${getPriorityDot(task.priority)}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{task.title}</p>
                  {task.due_date && <p className="text-xs text-zinc-400 mt-0.5">Prazo: {new Date(task.due_date).toLocaleDateString('pt-BR')}</p>}
                </div>
                <span className={`badge flex-shrink-0 ${getStatusColor(task.status)}`}>{STATUS_LABELS[task.status]}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Activity */}
        <div className="card">
          <div className="p-4 border-b border-zinc-100">
            <h2 className="font-semibold">Atividade Recente</h2>
          </div>
          <div className="p-4 space-y-3 max-h-80 overflow-auto">
            {!activities.length ? (
              <p className="text-sm text-zinc-400 text-center py-6">Nenhuma atividade</p>
            ) : activities.map((a: any) => (
              <div key={a.id} className="flex items-start gap-3">
                <div className="w-7 h-7 bg-zinc-900 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                  {getInitials(a.user?.name || 'U')}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-zinc-700">
                    <span className="font-medium">{a.user?.name}</span>
                    {' '}{ACTIVITY_LABELS[a.type] || a.type}{' '}
                    {a.task && (
                      <Link href={`/tarefas/${a.task_id}`} className="font-medium text-zinc-900 hover:underline">
                        {a.task.title}
                      </Link>
                    )}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">{timeAgo(a.created_at)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {canCreate && (
        <Link href="/tarefas/nova" className="sm:hidden fixed bottom-6 right-6 w-14 h-14 bg-zinc-900 text-white rounded-full flex items-center justify-center shadow-lg">
          <Plus className="w-6 h-6" />
        </Link>
      )}
    </div>
  )
}
