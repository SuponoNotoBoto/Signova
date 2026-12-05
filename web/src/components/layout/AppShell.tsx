'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  HelpCircle,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Sliders,
  X,
} from 'lucide-react';
import { useSignova } from '@/context/SignovaContext';
import { SignovaLogo } from '@/components/shared/SignovaLogo';
import { useToast } from '@/components/shared/ToastProvider';
import { WorkspaceMotion } from '@/components/layout/WorkspaceMotion';
import { ROLE_LABELS_I18N, UI_COPY } from '@/lib/i18n';
import { type UserRole } from '@/types/signova';

interface NavItem {
  href: string;
  labelKey: 'navOverview' | 'navCommunicate' | 'navLens' | 'navValidator' | 'navAdmin';
  icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }>;
  activeBg: string;
  roles?: UserRole[];
}

const PRIMARY_NAV: NavItem[] = [
  {
    href: '/ringkasan',
    labelKey: 'navOverview',
    icon: LayoutGrid,
    activeBg: 'bg-[#141414] text-white',
  },
  {
    href: '/communicate',
    labelKey: 'navCommunicate',
    icon: MessageSquare,
    activeBg: 'bg-[#E5EAAE] text-[#141414]',
  },
  {
    href: '/lens',
    labelKey: 'navLens',
    icon: BookOpen,
    activeBg: 'bg-[#DCD3F4] text-[#141414]',
  },
];

const MANAGEMENT_NAV: NavItem[] = [
  {
    href: '/validator',
    labelKey: 'navValidator',
    icon: CheckSquare,
    activeBg: 'bg-[#141414] text-white',
    roles: ['validator', 'admin'],
  },
  {
    href: '/admin',
    labelKey: 'navAdmin',
    icon: Sliders,
    activeBg: 'bg-[#141414] text-white',
    roles: ['admin'],
  },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useSignova();
  const toast = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

  const lang = user.language ?? 'id';
  const copy = UI_COPY[lang].shell;
  const roleLabels = ROLE_LABELS_I18N[lang];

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
    toast.info(
      lang === 'en' ? 'Signed out' : 'Berhasil keluar',
      lang === 'en' ? 'Your account session has ended.' : 'Sesi akun Anda telah ditutup.'
    );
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
            aria-label={copy.closeNav}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label={copy.navModulesAria} className="space-y-1">
          <div className="px-2.5 pb-1 text-[11px] font-mono uppercase tracking-wider text-[#595955]">
            {copy.workspaceGroup}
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
                <span>{copy[item.labelKey]}</span>
              </Link>
            );
          })}
        </nav>

        {visibleManagement.length > 0 && (
          <nav aria-label={copy.navManagementAria} className="space-y-1 pt-2 border-t border-[#E7E5E0]">
            <div className="px-2.5 pb-1 text-[11px] font-mono uppercase tracking-wider text-[#595955]">
              {copy.managementGroup}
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
                  <span>{copy[item.labelKey]}</span>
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
            <span>{copy.navSettings}</span>
          </Link>

          <Link
            href="/bantuan"
            onClick={() => setMobileOpen(false)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[40px] rounded-xl text-[13.5px] font-medium text-[#343432] hover:bg-[#F8F7F4] transition"
          >
            <HelpCircle className="w-4 h-4 shrink-0" aria-hidden={true} />
            <span>{copy.navHelp}</span>
          </Link>
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#E7E5E0]">
        <div className="px-2 py-1.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#141414] truncate">{user.name}</div>
            <div className="text-[11px] text-[#595955] truncate">
              {user.isAuthenticated
                ? user.isGuest
                  ? copy.guestActive
                  : roleLabels[user.role]
                : copy.publicMode}
            </div>
          </div>

          {user.isAuthenticated && !user.isGuest ? (
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="p-2 rounded-lg text-[#595955] hover:text-[#141414] hover:bg-[#F8F7F4]"
              title={copy.signOut}
              aria-label={copy.signOutAria}
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <Link
              href="/masuk"
              className="signova-btn-luminous px-3 py-1.5 rounded-full bg-[#141414] text-white text-xs font-medium shrink-0"
            >
              {copy.signIn}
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
            {user.isAuthenticated ? (user.isGuest ? copy.guestShort : roleLabels[user.role]) : copy.publicShort}
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#858580] text-[#141414]"
            aria-label={copy.openAppMenu}
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={copy.navDialogAria}>
          <div
            className="fixed inset-0 bg-black/35"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div
            data-lenis-prevent
            className="relative w-[270px] max-w-[85vw] bg-white h-full shadow-xl z-10 overflow-y-auto"
          >
            {renderSidebarContent()}
          </div>
        </div>
      )}

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-9 py-6 lg:py-8 max-w-[1320px]">
        <WorkspaceMotion>{children}</WorkspaceMotion>
      </main>
    </div>
  );
};
