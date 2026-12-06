'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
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
  UserRound,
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
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [leavingFromPath, setLeavingFromPath] = useState<string | null>(null);
  const collapseTimerRef = useRef<number | null>(null);
  const pendingHrefRef = useRef<string | null>(null);
  const navTimerRef = useRef<number | null>(null);
  const guardTimerRef = useRef<number | null>(null);

  const isLeavingTab = leavingFromPath === pathname;

  const openSidebar = () => {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    setSidebarExpanded(true);
  };

  const scheduleCloseSidebar = () => {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
    }
    collapseTimerRef.current = window.setTimeout(() => {
      setSidebarExpanded(false);
      collapseTimerRef.current = null;
    }, 140);
  };

  useEffect(() => {
    return () => {
      if (collapseTimerRef.current !== null) {
        window.clearTimeout(collapseTimerRef.current);
      }
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
      }
      if (guardTimerRef.current !== null) {
        window.clearTimeout(guardTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    if (guardTimerRef.current !== null) {
      window.clearTimeout(guardTimerRef.current);
      guardTimerRef.current = null;
    }
    pendingHrefRef.current = null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLeavingFromPath(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [pathname]);

  useEffect(() => {
    router.prefetch('/ringkasan');
    router.prefetch('/communicate');
    router.prefetch('/lens');
    router.prefetch('/pengaturan');
    if (user.role === 'validator' || user.role === 'admin') {
      router.prefetch('/validator');
    }
    if (user.role === 'admin') {
      router.prefetch('/admin');
    }
  }, [router, user.role]);

  const flushTabNavigation = () => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    const href = pendingHrefRef.current;
    if (!href) return;
    pendingHrefRef.current = null;
    router.push(href);
  };

  const handleWorkspaceTabClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileOpen(false);
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (pathname === href) {
      e.preventDefault();
      return;
    }
    const prefersReduced =
      user.reducedMotion ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (prefersReduced || typeof window === 'undefined') return;

    e.preventDefault();
    if (isLeavingTab) return;
    pendingHrefRef.current = href;
    setLeavingFromPath(pathname);
    if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current);
    if (guardTimerRef.current !== null) window.clearTimeout(guardTimerRef.current);
    navTimerRef.current = window.setTimeout(flushTabNavigation, 200);
    guardTimerRef.current = window.setTimeout(() => {
      setLeavingFromPath((curr) => (curr === pathname ? null : curr));
    }, 800);
  };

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

  const renderSidebarContent = (isCollapsed: boolean) => (
    <div className={`flex flex-col h-full justify-between transition-all duration-300 ${isCollapsed ? 'p-3' : 'p-4'}`}>
      <div className="space-y-7">
        <div className={`pt-2 pb-2 flex items-center ${isCollapsed ? 'justify-center px-0' : 'justify-between px-2'}`}>
          <SignovaLogo size="sm" href="/" collapsed={isCollapsed} />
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
          <div
            className={`px-2.5 text-[11px] font-mono uppercase tracking-wider text-[#595955] whitespace-nowrap overflow-hidden transition-all duration-200 ${
              isCollapsed ? 'opacity-0 h-0 pb-0' : 'opacity-100 h-5 pb-1'
            }`}
          >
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
                title={isCollapsed ? copy[item.labelKey] : undefined}
                onClick={(e) => handleWorkspaceTabClick(e, item.href)}
                className={`w-full flex items-center py-2.5 min-h-[42px] rounded-xl text-[13.5px] font-medium transition-all duration-200 ${
                  isCollapsed ? 'justify-center px-0 gap-0' : 'px-3 gap-2.5'
                } ${
                  isActive
                    ? `${item.activeBg} font-semibold`
                    : 'text-[#343432] hover:bg-[#F8F7F4] hover:text-[#141414]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                <span
                  className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${
                    isCollapsed ? 'max-w-0 opacity-0' : 'max-w-[160px] opacity-100'
                  }`}
                >
                  {copy[item.labelKey]}
                </span>
              </Link>
            );
          })}
        </nav>

        {visibleManagement.length > 0 && (
          <nav aria-label={copy.navManagementAria} className="space-y-1 pt-2 border-t border-[#E7E5E0]">
            <div
              className={`px-2.5 text-[11px] font-mono uppercase tracking-wider text-[#595955] whitespace-nowrap overflow-hidden transition-all duration-200 ${
                isCollapsed ? 'opacity-0 h-0 pb-0' : 'opacity-100 h-5 pb-1'
              }`}
            >
              {copy.managementGroup}
            </div>
            {visibleManagement.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={isCollapsed ? copy[item.labelKey] : undefined}
                  onClick={(e) => handleWorkspaceTabClick(e, item.href)}
                  className={`w-full flex items-center py-2.5 min-h-[42px] rounded-xl text-[13.5px] font-medium transition-all duration-200 ${
                    isCollapsed ? 'justify-center px-0 gap-0' : 'px-3 gap-2.5'
                  } ${
                    isActive
                      ? item.activeBg
                      : 'text-[#343432] hover:bg-[#F8F7F4] hover:text-[#141414]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                  <span
                    className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${
                      isCollapsed ? 'max-w-0 opacity-0' : 'max-w-[160px] opacity-100'
                    }`}
                  >
                    {copy[item.labelKey]}
                  </span>
                </Link>
              );
            })}
          </nav>
        )}

        <div className="space-y-1 pt-2 border-t border-[#E7E5E0]">
          <Link
            href="/pengaturan"
            title={isCollapsed ? copy.navSettings : undefined}
            onClick={(e) => handleWorkspaceTabClick(e, '/pengaturan')}
            className={`w-full flex items-center py-2.5 min-h-[40px] rounded-xl text-[13.5px] font-medium transition-all duration-200 ${
              isCollapsed ? 'justify-center px-0 gap-0' : 'px-3 gap-2.5'
            } ${
              pathname === '/pengaturan'
                ? 'bg-[#141414] text-white'
                : 'text-[#343432] hover:bg-[#F8F7F4]'
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" aria-hidden={true} />
            <span
              className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${
                isCollapsed ? 'max-w-0 opacity-0' : 'max-w-[160px] opacity-100'
              }`}
            >
              {copy.navSettings}
            </span>
          </Link>

          <Link
            href="/bantuan"
            title={isCollapsed ? copy.navHelp : undefined}
            onClick={(e) => handleWorkspaceTabClick(e, '/bantuan')}
            className={`w-full flex items-center py-2.5 min-h-[40px] rounded-xl text-[13.5px] font-medium text-[#343432] hover:bg-[#F8F7F4] transition-all duration-200 ${
              isCollapsed ? 'justify-center px-0 gap-0' : 'px-3 gap-2.5'
            }`}
          >
            <HelpCircle className="w-4 h-4 shrink-0" aria-hidden={true} />
            <span
              className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${
                isCollapsed ? 'max-w-0 opacity-0' : 'max-w-[160px] opacity-100'
              }`}
            >
              {copy.navHelp}
            </span>
          </Link>
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#E7E5E0]">
        <div className={`py-1.5 flex items-center ${isCollapsed ? 'justify-center px-0' : 'justify-between gap-2 px-2'}`}>
          <div
            className={`min-w-0 overflow-hidden transition-all duration-300 ${
              isCollapsed ? 'max-w-0 opacity-0' : 'max-w-[140px] opacity-100'
            }`}
          >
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
              className="p-2 rounded-lg text-[#595955] hover:text-[#141414] hover:bg-[#F8F7F4] shrink-0"
              title={copy.signOut}
              aria-label={copy.signOutAria}
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <Link
              href="/masuk"
              title={copy.signIn}
              aria-label={copy.signIn}
              className={`signova-btn-luminous rounded-full bg-[#141414] text-white text-xs font-medium shrink-0 inline-flex items-center justify-center ${
                isCollapsed ? 'w-9 h-9 p-0' : 'px-3 py-1.5'
              }`}
            >
              {isCollapsed ? <UserRound className="w-4 h-4" aria-hidden="true" /> : copy.signIn}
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
      <aside
        onMouseEnter={sidebarExpanded ? openSidebar : undefined}
        onMouseLeave={scheduleCloseSidebar}
        onFocus={openSidebar}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            scheduleCloseSidebar();
          }
        }}
        className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-[#E7E5E0] h-screen sticky top-0 z-20 transition-[width,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sidebarExpanded ? 'w-[244px] shadow-[8px_0_28px_rgba(20,20,20,0.06)]' : 'w-[76px]'
        }`}
      >
        {renderSidebarContent(!sidebarExpanded)}
        <div
          aria-hidden="true"
          onMouseEnter={openSidebar}
          className="absolute top-0 -right-2.5 w-5 h-full z-30 cursor-ew-resize group flex items-center justify-center"
        >
          <span
            className={`w-1 rounded-full transition-all duration-200 ${
              sidebarExpanded
                ? 'h-12 bg-[#141414]/45'
                : 'h-9 bg-[#D8D5CD] group-hover:h-12 group-hover:bg-[#141414]'
            }`}
          />
        </div>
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
            {renderSidebarContent(false)}
          </div>
        </div>
      )}

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-9 py-6 lg:py-8 max-w-[1320px]">
        <MotionConfig reducedMotion={user.reducedMotion ? 'always' : 'user'}>
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={isLeavingTab ? { opacity: 0, y: -8 } : { opacity: 1, y: 0 }}
            transition={{
              duration: isLeavingTab ? 0.16 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            onAnimationComplete={() => {
              if (isLeavingTab) flushTabNavigation();
            }}
            style={{ willChange: 'opacity, transform' }}
          >
            <WorkspaceMotion>{children}</WorkspaceMotion>
          </motion.div>
        </MotionConfig>
      </main>
    </div>
  );
};
