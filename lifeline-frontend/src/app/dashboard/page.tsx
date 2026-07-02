'use client';

import Link from 'next/link';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Activity as ActivityIcon,
  ChevronRight,
  PlusCircle,
  Pencil,
} from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { AppShell } from '@/components/AppShell';
import { useResponsibilities } from '@/hooks/useResponsibilities';
import { useEntities } from '@/hooks/useEntities';
import { getCurrentUser } from '@/lib/auth';
import {
  getGreeting,
  formatDateShort,
  formatDueLabel,
  formatRelativeTime,
  urgencyLevel,
} from '@/lib/format';
import type { Responsibility } from '@/types';

export default function DashboardPage() {
  return (
    <AuthGuard>
      <AppShell>
        <DashboardContent />
      </AppShell>
    </AuthGuard>
  );
}

function DashboardContent() {
  const user = getCurrentUser();
  const { data: responsibilities, isLoading } = useResponsibilities();
  const { data: entities } = useEntities();

  const active = responsibilities?.filter((r) => r.status !== 'COMPLETED') ?? [];
  const needsAttention = [...active]
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  const upcoming = [...active]
    .filter((r) => r.status === 'UPCOMING')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  const recentActivity = buildRecentActivity(responsibilities, entities);

  return (
    <div>
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">
            {getGreeting()}, {user?.name?.split(' ')[0] ?? 'Pengguna'} 👋
          </h1>
          <p className="mt-1 text-sm text-muted">
            Fokus pada hal yang penting hari ini.
          </p>
        </div>
        <Link
          href="/entities"
          className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white shadow-card transition hover:bg-primary-dark"
        >
          <Plus size={16} />
          Tambah Tanggung Jawab
        </Link>
      </div>

      {isLoading && <p className="mt-8 text-sm text-muted">Memuat...</p>}

      {!isLoading && (
        <section className="mt-8">
          <h2 className="mb-3 text-base font-semibold text-neutral-900">
            Perlu Perhatian
          </h2>
          {needsAttention.length > 0 ? (
            <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface shadow-card">
              {needsAttention.map((r) => (
                <NeedsAttentionRow key={r.id} responsibility={r} />
              ))}
            </div>
          ) : (
            <div className="rounded-card border border-border bg-surface p-6 text-center shadow-card">
              <p className="text-sm text-muted">
                Tidak ada yang perlu perhatian saat ini. Semua terkendali.
              </p>
            </div>
          )}
        </section>
      )}

      {!isLoading && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-card border border-border bg-surface p-5 shadow-card">
            <div className="mb-3 flex items-center gap-2">
              <Calendar size={18} className="text-neutral-500" />
              <h2 className="text-base font-semibold text-neutral-900">
                Akan Datang
              </h2>
            </div>

            {upcoming.length > 0 ? (
              <div className="space-y-1">
                {upcoming.map((r) => (
                  <UpcomingRow key={r.id} responsibility={r} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">Belum ada yang akan datang.</p>
            )}

            <Link
              href="/entities"
              className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
            >
              Lihat semua akan datang
            </Link>
          </div>

          <div className="rounded-card border border-border bg-surface p-5 shadow-card">
            <div className="mb-3 flex items-center gap-2">
              <ActivityIcon size={18} className="text-neutral-500" />
              <h2 className="text-base font-semibold text-neutral-900">
                Aktivitas Terbaru
              </h2>
            </div>

            {recentActivity.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${item.iconBg}`}
                    >
                      <item.icon size={14} className={item.iconColor} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-neutral-800">{item.label}</p>
                      <p className="text-xs text-muted">
                        {formatRelativeTime(item.time)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">Belum ada aktivitas.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function NeedsAttentionRow({ responsibility: r }: { responsibility: Responsibility }) {
  const level = urgencyLevel(r.dueDate, r.status);
  const config = {
    overdue: {
      icon: AlertCircle,
      iconBg: 'bg-danger-light',
      iconColor: 'text-danger',
      labelColor: 'text-danger',
    },
    soon: {
      icon: Clock,
      iconBg: 'bg-warning-light',
      iconColor: 'text-warning',
      labelColor: 'text-warning',
    },
    normal: {
      icon: CheckCircle2,
      iconBg: 'bg-success-light',
      iconColor: 'text-success',
      labelColor: 'text-success',
    },
  }[level];

  const Icon = config.icon;

  return (
    <Link
      href={`/entities/${r.entityId}`}
      className="flex items-center justify-between px-5 py-4 transition hover:bg-neutral-50"
    >
      <div className="flex items-center gap-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-full ${config.iconBg}`}>
          <Icon size={16} className={config.iconColor} />
        </div>
        <div>
          <p className="text-sm font-medium text-neutral-900">{r.title}</p>
          <p className="text-xs text-muted">
            Entity: {r.entity?.name ?? '—'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className={`text-sm font-medium ${config.labelColor}`}>
          {formatDueLabel(r.dueDate)}
        </span>
        <ChevronRight size={16} className="text-neutral-300" />
      </div>
    </Link>
  );
}

function UpcomingRow({ responsibility: r }: { responsibility: Responsibility }) {
  const { day, month } = formatDateShort(r.dueDate);
  return (
    <Link
      href={`/entities/${r.entityId}`}
      className="flex items-center justify-between rounded-xl px-1.5 py-2 transition hover:bg-neutral-50"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 flex-col items-center justify-center rounded-lg bg-primary/10">
          <span className="text-xs font-semibold leading-none text-primary">{day}</span>
          <span className="text-[10px] uppercase leading-none text-primary/70 mt-0.5">
            {month}
          </span>
        </div>
        <div>
          <p className="text-sm font-medium text-neutral-900">{r.title}</p>
          <p className="text-xs text-muted">Entity: {r.entity?.name ?? '—'}</p>
        </div>
      </div>
      <ChevronRight size={16} className="text-neutral-300" />
    </Link>
  );
}

interface ActivityItem {
  label: string;
  time: string;
  icon: typeof CheckCircle2;
  iconBg: string;
  iconColor: string;
}

function buildRecentActivity(
  responsibilities: Responsibility[] | undefined,
  entities: { id: string; name: string; updatedAt: string; createdAt: string }[] | undefined,
): ActivityItem[] {
  const items: ActivityItem[] = [];

  responsibilities
    ?.filter((r) => r.status === 'COMPLETED' && r.completedAt)
    .forEach((r) => {
      items.push({
        label: `Tanggung jawab "${r.title}" diselesaikan`,
        time: r.completedAt as string,
        icon: CheckCircle2,
        iconBg: 'bg-success-light',
        iconColor: 'text-success',
      });
    });

  entities?.forEach((e) => {
    const isNew = e.createdAt === e.updatedAt;
    items.push({
      label: isNew
        ? `Entity "${e.name}" ditambahkan`
        : `Entity "${e.name}" diperbarui`,
      time: e.updatedAt,
      icon: isNew ? PlusCircle : Pencil,
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary',
    });
  });

  return items
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 4);
}
