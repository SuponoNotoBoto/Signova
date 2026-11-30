'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  GraduationCap,
  HelpCircle,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldAlert,
  Sliders,
  Users,
  X,
} from 'lucide-react';
import { useSignova } from '@/context/SignovaContext';
import { SignovaLogo } from '@/components/shared/SignovaLogo';
import { ROLE_LABELS, type UserRole } from '@/types/signova';

interface NavItem {
  href: string;
  label: string;
  icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }>;
  activeBg: string;
  roles?: UserRole[];
}

const PRIMARY_NAV: NavItem[] = [
  {
    href: '/ringkasan',
    label: 'Ringkasan',
    icon: LayoutGrid,
    activeBg: 'bg-[#141414] text-white',
  },
  {
    href: '/communicate',
    label: 'Communicate',
    icon: MessageSquare,
    activeBg: 'bg-[#E5EAAE] text-[#141414]',
  },
  {
    href: '/coach',
    label: 'Coach',
    icon: GraduationCap,
    activeBg: 'bg-[#F6D8BE] text-[#141414]',
  },
  {
    href: '/lens',
    label: 'Lens',
    icon: BookOpen,
    activeBg: 'bg-[#DCD3F4] text-[#141414]',
  },
  {
    href: '/community',
    label: 'Community',
    icon: Users,
    activeBg: 'bg-[#D6E5F5] text-[#141414]',
  },
];

const MANAGEMENT_NAV: NavItem[] = [
  {
    href: '/validator',
    label: 'Ruang Validator',
    icon: CheckSquare,
    activeBg: 'bg-[#141414] text-white',
    roles: ['validator', 'admin'],
  },
  {
    href: '/admin',
    label: 'Administrator',
    icon: Sliders,
    activeBg: 'bg-[#141414] text-white',
    roles: ['admin'],
  },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut, setPrototypeRolePreview } = useSignova();
  const [mobileOpen, setMobileOpen] = useState(false);

  const showPrototypeControls = process.env.NEXT_PUBLIC_ENABLE_PROTOTYPE_CONTROLS === 'true';

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const visibleManagement = MANAGEMENT_NAV.filter(
    (item) => !item.roles || item.roles.includes(user.role)
  );

  const handleLogout = async () => {
    await signOut();
    router.push('/');
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        <div className="px-2 pt-1 flex items-center justify-between">
          <SignovaLogo size="sm" href="/" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-2 rounded-lg text-[#141414] border border-[#E7E5E0]"
            aria-label="Tutup navigasi"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Modul Aplikasi" className="space-y-1">
          <div className="px-2.5 pb-1 text-[11px] font-mono uppercase tracking-wider text-[#595955]">
            Ruang Kerja
          </div>
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || (item.href !== '/ringkasan' && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[42px] rounded-xl text-[13.5px] font-medium transition ${
                  isActive
                    ? `${item.activeBg} font-semibold`
                    : 'text-[#343432] hover:bg-[#F8F7F4] hover:text-[#141414]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {visibleManagement.length > 0 && (
          <nav aria-label="Manajemen Terotorisasi" className="space-y-1 pt-2 border-t border-[#E7E5E0]">
            <div className="px-2.5 pb-1 text-[11px] font-mono uppercase tracking-wider text-[#595955]">
              Manajemen & Validasi
            </div>
            {visibleManagement.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[42px] rounded-xl text-[13.5px] font-medium transition ${
                    isActive
                      ? item.activeBg
                      : 'text-[#343432] hover:bg-[#F8F7F4] hover:text-[#141414]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        )}

        <div className="space-y-1 pt-2 border-t border-[#E7E5E0]">
          <Link
            href="/pengaturan"
            onClick={() => setMobileOpen(false)}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[40px] rounded-xl text-[13.5px] font-medium transition ${
              pathname === '/pengaturan'
                ? 'bg-[#141414] text-white'
                : 'text-[#343432] hover:bg-[#F8F7F4]'
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" aria-hidden={true} />
            <span>Pengaturan</span>
          </Link>

          <Link
            href="/bantuan"
            onClick={() => setMobileOpen(false)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[40px] rounded-xl text-[13.5px] font-medium text-[#343432] hover:bg-[#F8F7F4] transition"
          >
            <HelpCircle className="w-4 h-4 shrink-0" aria-hidden={true} />
            <span>Pusat Bantuan</span>
          </Link>
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#E7E5E0]">
        {showPrototypeControls && (
          <div className="p-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[#595955] mb-1">
              <ShieldAlert className="w-3 h-3" aria-hidden="true" />
              <span>Simulasi Peran (Dev)</span>
            </div>
            <label htmlFor="role-dev-switcher" className="text-[11px] text-[#343432] block mb-1">
              Peran pratinjau:
            </label>
            <select
              id="role-dev-switcher"
              value={user.role}
              onChange={(e) => setPrototypeRolePreview(e.target.value as UserRole)}
              className="w-full text-xs bg-white border border-[#858580] rounded-lg px-2 py-1.5 text-[#141414] font-medium"
            >
              {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="px-2 py-1.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#141414] truncate">{user.name}</div>
            <div className="text-[11px] text-[#595955] truncate">
              {user.isAuthenticated
                ? user.isGuest
                  ? 'Sesi Tamu Aktif'
                  : ROLE_LABELS[user.role]
                : 'Belum Masuk (Mode Publik)'}
            </div>
          </div>

          {user.isAuthenticated && !user.isGuest ? (
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="p-2 rounded-lg text-[#595955] hover:text-[#141414] hover:bg-[#F8F7F4]"
              title="Keluar"
              aria-label="Keluar dari akun"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <Link
              href="/masuk"
              className="px-3 py-1.5 rounded-full bg-[#141414] text-white text-xs font-medium shrink-0"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen bg-[#F8F7F4] text-[#141414] flex flex-col lg:flex-row ${
        user.reducedMotion ? '[&_*]:!transition-none [&_*]:!animate-none' : ''
      } ${user.highContrastBorders ? '[&_*]:border-[#595955]' : ''}`}
    >
      <aside className="hidden lg:block w-[240px] shrink-0 bg-white border-r border-[#E7E5E0] h-screen sticky top-0">
        {renderSidebarContent()}
      </aside>

      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E7E5E0] px-4 h-14 flex items-center justify-between">
        <SignovaLogo size="sm" href="/" />
        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#F8F7F4] border border-[#E7E5E0] text-[#343432]">
            {user.isAuthenticated ? (user.isGuest ? 'Tamu' : ROLE_LABELS[user.role]) : 'Publik'}
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#858580] text-[#141414]"
            aria-label="Buka menu aplikasi"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menu Navigasi">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-[270px] max-w-[85vw] bg-white h-full shadow-xl z-10 overflow-y-auto">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-9 py-6 lg:py-8 max-w-[1320px]">
        {children}
      </main>
    </div>
  );
};
