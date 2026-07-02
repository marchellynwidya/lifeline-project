'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, X } from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { AppShell } from '@/components/AppShell';
import { useEntities, useCreateEntity } from '@/hooks/useEntities';
import { useCategories } from '@/hooks/useCategories';

export default function EntitiesPage() {
  return (
    <AuthGuard>
      <AppShell>
        <EntitiesContent />
      </AppShell>
    </AuthGuard>
  );
}

function EntitiesContent() {
  const { data: entities, isLoading } = useEntities();
  const [showForm, setShowForm] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">
            Entities
          </h1>
          <p className="mt-1 text-sm text-muted">
            Semua hal yang kamu miliki atau urus.
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white shadow-card transition hover:bg-primary-dark"
        >
          <Plus size={16} />
          Tambah Entity
        </button>
      </div>

      {isLoading && <p className="mt-8 text-sm text-muted">Memuat...</p>}

      {!isLoading && entities && entities.length === 0 && (
        <p className="mt-8 text-sm text-muted">
          Belum ada entity. Tambahkan yang pertama, misalnya kendaraan atau
          dokumen penting.
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {entities?.map((entity) => (
          <Link
            key={entity.id}
            href={`/entities/${entity.id}`}
            className="rounded-card border border-border bg-surface p-4 shadow-card transition hover:border-primary"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {entity.category?.name ?? 'Lainnya'}
            </p>
            <p className="mt-1 font-medium text-neutral-900">{entity.name}</p>
            <p className="mt-1 text-xs text-muted">
              {entity._count?.responsibilities ?? 0} tanggung jawab
            </p>
          </Link>
        ))}
      </div>

      {showForm && <CreateEntityModal onClose={() => setShowForm(false)} />}
    </div>
  );
}

function CreateEntityModal({ onClose }: { onClose: () => void }) {
  const { data: categories } = useCategories();
  const createMutation = useCreateEntity();

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!categoryId) {
      setError('Pilih kategori terlebih dahulu');
      return;
    }
    try {
      await createMutation.mutateAsync({ name, categoryId, description });
      onClose();
    } catch {
      setError('Gagal menambahkan entity. Coba lagi.');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
      <div className="w-full max-w-sm rounded-card bg-surface p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">
            Tambah Entity
          </h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Nama
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
              placeholder="Motor Honda Vario 2022"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Kategori
            </label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
            >
              <option value="">Pilih kategori</option>
              {categories?.map((parent) => (
                <optgroup key={parent.id} label={parent.name}>
                  {parent.children && parent.children.length > 0 ? (
                    parent.children.map((child) => (
                      <option key={child.id} value={child.id}>
                        {child.name}
                      </option>
                    ))
                  ) : (
                    <option value={parent.id}>{parent.name}</option>
                  )}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Deskripsi (opsional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full rounded-lg bg-primary py-2 text-sm font-medium text-white transition hover:bg-primary-dark disabled:opacity-60"
          >
            {createMutation.isPending ? 'Menyimpan...' : 'Simpan'}
          </button>
        </form>
      </div>
    </div>
  );
}
