'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { STATUS_LABELS, PRIORITY_LABELS, getStatusColor, getPriorityColor, getPriorityDot, getInitials, formatDateShort } from '@/types'
import { Plus, Search, User, Calendar } from 'lucide-react'

export default function TarefasPage() {
  const { profile } = useAuth()
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterPriority, setFilterPriority] = useState('')

  useEffect(() => { if (profile) loadTasks() }, [profile])

  async function loadTasks() {
    setLoading(true)
    const { data } = await supabase
      .from('tasks')
      .select('*, creator:profiles!created_by(name), assignee:profiles!assigned_to(name)')
      .order('created_at', { ascending: false })
    setTasks(data || [])
    setLoading(false)
  }

  const filtered = tasks.filter(t => {
    if (filterStatus && t.status !== filterStatus) return false
    if (filterPriority && t.priority !== filterPriority) return false
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const canCreate = profile?.role === 'admin' || profile?.role === 'gestor'

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tarefas</h1>
          <p className="text-zinc-500 text-sm mt-1">{filtered.length} tarefa{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        {canCreate && (
          <Link href="/tarefas/nova" className="btn-primary hidden sm:inline-flex">
            <Plus className="w-4 h-4" />Nova Tarefa
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input className="input pl-9" placeholder="Buscar tarefas..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-44" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Todos os status</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="input w-44" value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="">Todas prioridades</option>
          {Object.entries(PRIORITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {(filterStatus || filterPriority || search) && (
          <button onClick={() => { setFilterStatus(''); setFilterPriority(''); setSearch('') }}
            className="btn-ghost text-red-600 hover:bg-red-50">Limpar</button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-zinc-500 font-medium">Nenhuma tarefa encontrada</p>
            {canCreate && <Link href="/tarefas/nova" className="btn-primary mt-4 inline-flex">Criar primeira tarefa</Link>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Tarefa</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden md:table-cell">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden lg:table-cell">Prioridade</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden lg:table-cell">Responsável</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden xl:table-cell">Prazo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map(task => (
                  <tr key={task.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link href={`/tarefas/${task.id}`} className="block">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${getPriorityDot(task.priority)}`} />
                          <span className="text-sm font-medium hover:underline line-clamp-1">{task.title}</span>
                        </div>
                        {task.description && <p className="text-xs text-zinc-500 mt-0.5 ml-4 line-clamp-1">{task.description}</p>}
                      </Link>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`badge ${getStatusColor(task.status)}`}>{STATUS_LABELS[task.status]}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className={`badge ${getPriorityColor(task.priority)}`}>{PRIORITY_LABELS[task.priority]}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {task.assignee ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-zinc-800 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            {getInitials(task.assignee.name)}
                          </div>
                          <span className="text-sm text-zinc-700">{task.assignee.name.split(' ')[0]}</span>
                        </div>
                      ) : <span className="text-xs text-zinc-400 flex items-center gap-1"><User className="w-3 h-3" />Não atribuído</span>}
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      {task.due_date
                        ? <span className="text-xs text-zinc-600 flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDateShort(task.due_date)}</span>
                        : <span className="text-xs text-zinc-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {canCreate && (
        <Link href="/tarefas/nova" className="sm:hidden fixed bottom-6 right-6 w-14 h-14 bg-zinc-900 text-white rounded-full flex items-center justify-center shadow-lg">
          <Plus className="w-6 h-6" />
        </Link>
      )}
    </div>
  )
}
