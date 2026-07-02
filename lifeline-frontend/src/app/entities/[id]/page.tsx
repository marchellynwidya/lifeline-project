'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { AppShell } from '@/components/AppShell';
import { StatusBadge } from '@/components/StatusBadge';
import { useEntity, useDeleteEntity } from '@/hooks/useEntities';
import {
  useCreateResponsibility,
  useCompleteResponsibility,
} from '@/hooks/useResponsibilities';
import type { ResponsibilityType, RecurrenceInterval } from '@/types';

const typeOptions: ResponsibilityType[] = [
  'RENEW',
  'PAY',
  'MAINTAIN',
  'REPLACE',
  'INSPECT',
  'BACKUP',
  'UPDATE',
  'VERIFY',
  'SERVICE',
  'OTHER',
];

const recurrenceOptions: RecurrenceInterval[] = [
  'NONE',
  'DAILY',
  'WEEKLY',
  'MONTHLY',
  'YEARLY',
  'CUSTOM_DAYS',
];

export default function EntityDetailPage() {
  return (
    <AuthGuard>
      <AppShell>
        <EntityDetailContent />
      </AppShell>
    </AuthGuard>
  );
}

function EntityDetailContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: entity, isLoading } = useEntity(id);
  const deleteMutation = useDeleteEntity();
  const completeMutation = useCompleteResponsibility();
  const [showForm, setShowForm] = useState(false);

  async function handleDeleteEntity() {
    if (!confirm(`Hapus entity "${entity?.name}"? Data akan diarsipkan.`)) return;
    await deleteMutation.mutateAsync(id);
    router.push('/entities');
  }

  if (isLoading) {
    return <p className="text-sm text-muted">Memuat...</p>;
  }

  if (!entity) {
    return <p className="text-sm text-muted">Entity tidak ditemukan.</p>;
  }

  return (
    <div>
      <button
        onClick={() => router.push('/entities')}
        className="flex items-center gap-1 text-sm text-muted hover:text-neutral-700"
      >
        <ArrowLeft size={16} />
        Kembali
      </button>

      <div className="mt-4 flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {entity.category?.name}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-neutral-900">
            {entity.name}
          </h1>
          {entity.description && (
            <p className="mt-1 text-sm text-muted">{entity.description}</p>
          )}
        </div>
        <button
          onClick={handleDeleteEntity}
          className="text-neutral-400 transition hover:text-red-600"
          title="Hapus entity"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Tanggung Jawab
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-sm font-medium text-white shadow-card transition hover:bg-primary-dark"
        >
          <Plus size={14} />
          Tambah
        </button>
      </div>

      <div className="mt-3 space-y-2">
        {entity.responsibilities && entity.responsibilities.length > 0 ? (
          entity.responsibilities.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-card border border-border bg-surface px-4 py-3 shadow-card"
            >
              <div>
                <p className="text-sm font-medium text-neutral-900">
                  {r.title}
                </p>
                <p className="text-xs text-muted">
                  Jatuh tempo{' '}
                  {new Date(r.dueDate).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                  {r.isRecurring ? ' · Berulang' : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={r.status} />
                {r.status !== 'COMPLETED' && (
                  <button
                    onClick={() => completeMutation.mutate({ id: r.id })}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Selesai
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted">
            Belum ada tanggung jawab untuk entity ini.
          </p>
        )}
      </div>

      {showForm && (
        <CreateResponsibilityModal
          entityId={id}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}

function CreateResponsibilityModal({
  entityId,
  onClose,
}: {
  entityId: string;
  onClose: () => void;
}) {
  const createMutation = useCreateResponsibility();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<ResponsibilityType>('PAY');
  const [dueDate, setDueDate] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceInterval, setRecurrenceInterval] =
    useState<RecurrenceInterval>('NONE');
  const [estimatedCost, setEstimatedCost] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await createMutation.mutateAsync({
        entityId,
        title,
        type,
        dueDate: new Date(dueDate).toISOString(),
        isRecurring,
        recurrenceInterval: isRecurring ? recurrenceInterval : 'NONE',
        estimatedCost: estimatedCost ? Number(estimatedCost) : undefined,
      });
      onClose();
    } catch {
      setError('Gagal menambahkan. Periksa kembali data yang diisi.');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
      <div className="w-full max-w-sm rounded-card bg-surface p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-neutral-900">
          Tambah Tanggung Jawab
        </h2>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Judul
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
              placeholder="Bayar Pajak Tahunan"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Jenis
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ResponsibilityType)}
              className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
            >
              {typeOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Jatuh Tempo
            </label>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
              />
              Berulang
            </label>
          </div>

          {isRecurring && (
            <div>
              <label className="block text-sm font-medium text-neutral-700">
                Interval
              </label>
              <select
                value={recurrenceInterval}
                onChange={(e) =>
                  setRecurrenceInterval(e.target.value as RecurrenceInterval)
                }
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
              >
                {recurrenceOptions
                  .filter((r) => r !== 'NONE')
                  .map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Estimasi Biaya (opsional)
            </label>
            <input
              type="number"
              value={estimatedCost}
              onChange={(e) => setEstimatedCost(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
              placeholder="150000"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-border py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 rounded-lg bg-primary py-2 text-sm font-medium text-white transition hover:bg-primary-dark disabled:opacity-60"
            >
              {createMutation.isPending ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
