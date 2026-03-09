export type UserRole = 'admin' | 'gestor' | 'colaborador'
export type TaskStatus = 'pendente' | 'em_andamento' | 'em_revisao' | 'concluida' | 'cancelada'
export type TaskPriority = 'baixa' | 'media' | 'alta' | 'urgente'
export type ActivityType = 'comment' | 'status_change' | 'assignment' | 'creation' | 'edit'
export type TaskRecurrence = 'none' | 'daily' | 'weekly' | 'monthly' | 'custom_day'

export interface Profile {
  id: string
  name: string
  email: string
  role: UserRole
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  created_by: string
  assigned_to: string | null
  recurrence: TaskRecurrence
  recurrence_day: number | null
  created_at: string
  updated_at: string
  creator?: Profile
  assignee?: Profile
}

export interface TaskActivity {
  id: string
  task_id: string
  user_id: string
  type: ActivityType
  content: string | null
  metadata: any
  created_at: string
  user?: Profile
  task?: Task
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  gestor: 'Gestor',
  colaborador: 'Colaborador',
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pendente: 'Pendente',
  em_andamento: 'Em Andamento',
  em_revisao: 'Em Revisão',
  concluida: 'Concluída',
  cancelada: 'Cancelada',
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
  urgente: 'Urgente',
}

export const RECURRENCE_LABELS: Record<TaskRecurrence, string> = {
  none: 'Sem repetição',
  daily: 'Diariamente',
  weekly: 'Semanalmente',
  monthly: 'Mensalmente',
  custom_day: 'Todo dia específico do mês',
}

export function getStatusColor(status: TaskStatus): string {
  const colors: Record<TaskStatus, string> = {
    pendente: 'bg-slate-100 text-slate-700',
    em_andamento: 'bg-blue-100 text-blue-700',
    em_revisao: 'bg-amber-100 text-amber-700',
    concluida: 'bg-emerald-100 text-emerald-700',
    cancelada: 'bg-red-100 text-red-600',
  }
  return colors[status]
}

export function getPriorityColor(priority: TaskPriority): string {
  const colors: Record<TaskPriority, string> = {
    baixa: 'bg-slate-100 text-slate-600',
    media: 'bg-sky-100 text-sky-700',
    alta: 'bg-orange-100 text-orange-700',
    urgente: 'bg-red-100 text-red-700',
  }
  return colors[priority]
}

export function getPriorityDot(priority: TaskPriority): string {
  const colors: Record<TaskPriority, string> = {
    baixa: 'bg-slate-400',
    media: 'bg-sky-500',
    alta: 'bg-orange-500',
    urgente: 'bg-red-500',
  }
  return colors[priority]
}

export function getInitials(name: string): string {
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

export function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'agora mesmo'
  if (mins < 60) return `há ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `há ${hours}h`
  const days = Math.floor(hours / 24)
  return `há ${days} dia${days > 1 ? 's' : ''}`
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
}

export function formatDateShort(date: string): string {
  return new Date(date).toLocaleDateString('pt-BR')
}

export function getRecurrenceLabel(recurrence: TaskRecurrence, day?: number | null): string {
  if (recurrence === 'custom_day' && day) return `Todo dia ${day} do mês`
  return RECURRENCE_LABELS[recurrence]
}
