'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Boxes, LogOut, Heart, Bell, ChevronDown } from 'lucide-react';
import { logout, getCurrentUser } from '@/lib/auth';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/entities', label: 'Entities', icon: Boxes },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = getCurrentUser();
  const initial = user?.name?.charAt(0)?.toUpperCase() ?? 'U';

  function handleLogout() {
    logout();
    router.push('/login');
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="flex w-64 flex-col border-r border-border bg-surface px-4 py-6">
        <div className="flex items-center gap-2 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <Heart size={18} className="text-primary" fill="currentColor" />
          </div>
          <span className="text-lg font-semibold text-neutral-900">Lifeline</span>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-border px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-neutral-900">
              {user?.name ?? 'Pengguna'}
            </p>
            <p className="text-xs text-muted">Akun Pribadi</p>
          </div>
          <ChevronDown size={16} className="text-muted" />
        </div>

        <nav className="mt-6 flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
                  active
                    ? 'bg-primary/10 font-medium text-primary'
                    : 'text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-neutral-600 transition hover:bg-neutral-50"
        >
          <LogOut size={18} />
          Keluar
        </button>
      </aside>

      <main className="flex-1 overflow-y-auto px-10 py-8">
        <div className="mb-6 flex items-center justify-end gap-4">
          <button className="text-neutral-400 transition hover:text-neutral-600">
            <Bell size={20} />
          </button>
          <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {initial}
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-success" />
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
