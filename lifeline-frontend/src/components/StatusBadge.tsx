import type { ResponsibilityStatus } from '@/types';

const statusConfig: Record<
  ResponsibilityStatus,
  { label: string; className: string }
> = {
  UPCOMING: { label: 'Akan Datang', className: 'bg-blue-50 text-blue-700' },
  DUE: { label: 'Jatuh Tempo', className: 'bg-amber-50 text-amber-700' },
  OVERDUE: { label: 'Terlambat', className: 'bg-red-50 text-red-700' },
  COMPLETED: { label: 'Selesai', className: 'bg-green-50 text-green-700' },
  SKIPPED: { label: 'Dilewati', className: 'bg-neutral-100 text-neutral-500' },
};

export function StatusBadge({ status }: { status: ResponsibilityStatus }) {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}
