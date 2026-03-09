'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';
import { STATUS_LABELS, PRIORITY_LABELS, RECURRENCE_LABELS } from '@/types';
import { ArrowLeft, Loader2, RefreshCw, Trash2 } from 'lucide-react';

export default function EditarTarefaPage() {
  const { id } = useParams();
  const router = useRouter();
  const { profile } = useAuth();
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'pendente',
    priority: 'media',
    assigned_to: '',
    due_date: '',
    recurrence: 'none',
    recurrence_day: '',
  });

  useEffect(() => {
    if (profile) load();
  }, [profile, id]);

  async function load() {
    const [{ data: task }, { data: profs }] = await Promise.all([
      supabase.from('tasks').select('*').eq('id', id).single(),
      supabase.from('profiles').select('id, name').order('name'),
    ]);

    if (!task) {
      router.push('/tarefas');
      return;
    }

    // Check permission
    const canEdit =
      profile!.role === 'admin' ||
      (profile!.role === 'gestor' && task.created_by === profile!.id);
    if (!canEdit) {
      router.push('/tarefas/' + id);
      return;
    }

    setForm({
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'pendente',
      priority: task.priority || 'media',
      assigned_to: task.assigned_to || '',
      due_date: task.due_date ? task.due_date.split('T')[0] : '',
      recurrence: task.recurrence || 'none',
      recurrence_day: task.recurrence_day?.toString() || '',
    });
    setProfiles(profs || []);
    setLoading(false);
  }

  function update(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Título é obrigatório.');
      return;
    }
    if (
      form.recurrence === 'custom_day' &&
      (!form.recurrence_day ||
        Number(form.recurrence_day) < 1 ||
        Number(form.recurrence_day) > 31)
    ) {
      setError('Informe um dia válido (1-31).');
      return;
    }
    setSaving(true);
    setError('');

    const { error: err } = await supabase
      .from('tasks')
      .update({
        title: form.title.trim(),
        description: form.description.trim() || null,
        status: form.status,
        priority: form.priority,
        assigned_to: form.assigned_to || null,
        due_date: form.due_date || null,
        recurrence: form.recurrence,
        recurrence_day:
          form.recurrence === 'custom_day' ? Number(form.recurrence_day) : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (err) {
      setError('Erro ao salvar: ' + err.message);
      setSaving(false);
      return;
    }

    await supabase.from('task_activities').insert({
      task_id: id,
      user_id: profile!.id,
      type: 'edit',
    });

    router.push('/tarefas/' + id);
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    await supabase.from('task_activities').delete().eq('task_id', id);
    await supabase.from('tasks').delete().eq('id', id);
    router.push('/tarefas');
  }

  if (loading)
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="space-y-6 max-w-2xl">
      <Link
        href={'/tarefas/' + id}
        className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar para tarefa
      </Link>
      <div>
        <h1 className="text-2xl font-bold">Editar Tarefa</h1>
        <p className="text-zinc-500 text-sm mt-1">Altere os dados da tarefa</p>
      </div>

      <div className="card p-6">
        {error && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Título *</label>
            <input
              className="input"
              placeholder="Título da tarefa"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Descrição</label>
            <textarea
              className="input resize-none"
              rows={4}
              placeholder="Descreva a tarefa..."
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Status</label>
              <select
                className="input"
                value={form.status}
                onChange={(e) => update('status', e.target.value)}
              >
                {Object.entries(STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Prioridade</label>
              <select
                className="input"
                value={form.priority}
                onChange={(e) => update('priority', e.target.value)}
              >
                {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Responsável</label>
              <select
                className="input"
                value={form.assigned_to}
                onChange={(e) => update('assigned_to', e.target.value)}
              >
                <option value="">Não atribuído</option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Prazo</label>
              <input
                type="date"
                className="input"
                value={form.due_date}
                onChange={(e) => update('due_date', e.target.value)}
              />
            </div>
          </div>

          {/* Recurrence */}
          <div className="border-t border-zinc-100 pt-4">
            <div className="flex items-center gap-2 mb-3">
              <RefreshCw className="w-4 h-4 text-zinc-500" />
              <span className="text-sm font-semibold text-zinc-700">
                Repetição
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Frequência</label>
                <select
                  className="input"
                  value={form.recurrence}
                  onChange={(e) => update('recurrence', e.target.value)}
                >
                  {Object.entries(RECURRENCE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              {form.recurrence === 'custom_day' && (
                <div>
                  <label className="label">Dia do mês (1-31)</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    className="input"
                    placeholder="Ex: 10"
                    value={form.recurrence_day}
                    onChange={(e) => update('recurrence_day', e.target.value)}
                  />
                </div>
              )}
            </div>
            {form.recurrence !== 'none' && (
              <div className="mt-3 p-3 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-700 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 flex-shrink-0" />
                {form.recurrence === 'daily' &&
                  'Esta tarefa se repetirá todos os dias'}
                {form.recurrence === 'weekly' &&
                  'Esta tarefa se repetirá toda semana'}
                {form.recurrence === 'monthly' &&
                  'Esta tarefa se repetirá todo mês'}
                {form.recurrence === 'custom_day' &&
                  form.recurrence_day &&
                  'Esta tarefa se repetirá todo dia ' +
                    form.recurrence_day +
                    ' do mês'}
                {form.recurrence === 'custom_day' &&
                  !form.recurrence_day &&
                  'Informe o dia do mês'}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar Alterações'
              )}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => router.back()}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>

      {/* Delete */}
      {profile?.role === 'admin' && (
        <div className="card p-4 border-red-200">
          <h3 className="font-semibold text-red-700 mb-2">Zona de Perigo</h3>
          <p className="text-sm text-zinc-500 mb-3">
            Excluir esta tarefa é permanente e não pode ser desfeito.
          </p>
          {confirmDelete ? (
            <div className="flex items-center gap-3">
              <p className="text-sm font-medium text-red-700">
                Tem certeza? Esta ação é irreversível.
              </p>
              <button
                onClick={handleDelete}
                className="btn-danger"
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Excluindo...
                  </>
                ) : (
                  'Sim, excluir'
                )}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="btn-secondary"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button onClick={handleDelete} className="btn-danger">
              <Trash2 className="w-4 h-4" />
              Excluir Tarefa
            </button>
          )}
        </div>
      )}
    </div>
  );
}
