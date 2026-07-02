export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

const monthShort = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export function formatDateShort(dateStr: string): { day: string; month: string } {
  const d = new Date(dateStr);
  return { day: String(d.getDate()), month: monthShort[d.getMonth()] };
}

export function formatDueLabel(dateStr: string): string {
  const due = new Date(dateStr);
  const now = new Date();
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((dueDay.getTime() - today.getTime()) / 86400000);

  if (diffDays < 0) return formatFullDate(dateStr);
  if (diffDays === 0) return 'Hari ini';
  if (diffDays === 1) return 'Besok';
  if (diffDays <= 7) return 'Minggu ini';
  if (diffDays <= 14) return 'Minggu depan';
  return formatFullDate(dateStr);
}

export function formatFullDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getDate()} ${monthShort[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatRelativeTime(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Baru saja';
  if (minutes < 60) return `${minutes} menit yang lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam yang lalu`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari yang lalu`;
  return formatFullDate(dateStr);
}

export function urgencyLevel(
  dueDate: string,
  status: string,
): 'overdue' | 'soon' | 'normal' {
  if (status === 'OVERDUE') return 'overdue';
  const diffDays = Math.round(
    (new Date(dueDate).getTime() - Date.now()) / 86400000,
  );
  if (diffDays <= 3) return 'soon';
  return 'normal';
}
