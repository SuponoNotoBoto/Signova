import React, { useState } from 'react';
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
import { AppModule, useSignova } from '../../context/SignovaContext';
import { ROLE_LABELS, UserRole } from '../../data/signovaData';
import { SignovaLogo } from '../shared/SignovaLogo';

interface NavItem {
  id: AppModule;
  label: string;
  icon: React.FC<{ className?: string }>;
  activeBg: string;
  roles?: UserRole[];
}

const PRIMARY_NAV: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Ringkasan',
    icon: LayoutGrid,
    activeBg: 'bg-[#141414] text-white',
  },
  {
    id: 'communicate',
    label: 'Communicate',
    icon: MessageSquare,
    activeBg: 'bg-[#E5EAAE] text-[#141414]',
  },
  {
    id: 'coach',
    label: 'Coach',
    icon: GraduationCap,
    activeBg: 'bg-[#F6D8BE] text-[#141414]',
  },
  {
    id: 'lens',
    label: 'Lens',
    icon: BookOpen,
    activeBg: 'bg-[#DCD3F4] text-[#141414]',
  },
  {
    id: 'community',
    label: 'Community',
    icon: Users,
    activeBg: 'bg-[#D6E5F5] text-[#141414]',
  },
];

const MANAGEMENT_NAV: NavItem[] = [
  {
    id: 'validator',
    label: 'Ruang Validator',
    icon: CheckSquare,
    activeBg: 'bg-[#141414] text-white',
    roles: ['validator', 'admin'],
  },
  {
    id: 'admin',
    label: 'Administrator',
    icon: Sliders,
    activeBg: 'bg-[#141414] text-white',
    roles: ['admin'],
  },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeModule,
    setActiveModule,
    user,
    updateUser,
    setView,
    setAuthStep,
    logout,
  } = useSignova();

  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleManagement = MANAGEMENT_NAV.filter(
    (item) => !item.roles || item.roles.includes(user.role)
  );

  const handleSelectModule = (mod: AppModule) => {
    setActiveModule(mod);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        <div className="px-2 pt-1 flex items-center justify-between">
          <SignovaLogo size="sm" onClick={() => setView('landing')} />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#343432]"
            aria-label="Tutup navigasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Navigation */}
        <nav aria-label="Modul Aplikasi" className="space-y-1">
          <div className="px-2.5 pb-1 text-[10.5px] font-mono uppercase tracking-wider text-[#747470]">
            Ruang Kerja
          </div>
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectModule(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition ${
                  isActive
                    ? `${item.activeBg} font-semibold`
                    : 'text-[#343432] hover:bg-[#F8F7F4] hover:text-[#141414]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Authorized Role Workspaces */}
        {visibleManagement.length > 0 && (
          <nav aria-label="Manajemen Terotorisasi" className="space-y-1 pt-2 border-t border-[#E7E5E0]">
            <div className="px-2.5 pb-1 text-[10.5px] font-mono uppercase tracking-wider text-[#747470]">
              Manajemen & Validasi
            </div>
            {visibleManagement.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectModule(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition ${
                    isActive
                      ? item.activeBg
                      : 'text-[#343432] hover:bg-[#F8F7F4] hover:text-[#141414]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Secondary Links */}
        <div className="space-y-1 pt-2 border-t border-[#E7E5E0]">
          <button
            type="button"
            onClick={() => handleSelectModule('settings')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium transition ${
              activeModule === 'settings'
                ? 'bg-[#141414] text-white'
                : 'text-[#343432] hover:bg-[#F8F7F4]'
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>Pengaturan</span>
          </button>

          <button
            type="button"
            onClick={() => setView('help')}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium text-[#343432] hover:bg-[#F8F7F4] transition"
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>Pusat Bantuan</span>
          </button>
        </div>
      </div>

      {/* Bottom User Card + Transparent Prototype Role Switcher */}
      <div className="space-y-3 pt-4 border-t border-[#E7E5E0]">
        <div className="p-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[#747470] mb-1">
            <ShieldAlert className="w-3 h-3" />
            <span>Simulasi Peran Prototipe</span>
          </div>
          <label htmlFor="role-demo-switcher" className="sr-only">
            Pilih peran demonstrasi prototipe
          </label>
          <select
            id="role-demo-switcher"
            value={user.role}
            onChange={(e) => {
              const nextRole = e.target.value as UserRole;
              updateUser({
                role: nextRole,
                isGuest: nextRole === 'guest',
                name: nextRole === 'guest' ? 'Pengguna Tamu' : user.name === 'Pengguna Tamu' ? 'Raka Pratama' : user.name,
              });
              if (nextRole !== 'admin' && activeModule === 'admin') {
                setActiveModule('dashboard');
              }
              if (nextRole !== 'validator' && nextRole !== 'admin' && activeModule === 'validator') {
                setActiveModule('dashboard');
              }
            }}
            className="w-full text-xs bg-white border border-[#E7E5E0] rounded-lg px-2 py-1.5 text-[#141414] font-medium"
          >
            {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
          <p className="text-[10px] text-[#747470] mt-1 leading-tight">
            Hanya untuk peninjauan antarmuka; otorisasi nyata dikelola di server produksi.
          </p>
        </div>

        <div className="px-2 py-1.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#141414] truncate">{user.name}</div>
            <div className="text-[11px] text-[#747470] truncate">
              {user.isGuest ? 'Status: Akses Tamu' : ROLE_LABELS[user.role]}
            </div>
          </div>

          {user.isGuest ? (
            <button
              type="button"
              onClick={() => {
                setAuthStep('login');
                setView('auth');
              }}
              className="px-2.5 py-1 rounded-full bg-[#141414] text-white text-[11px] font-medium shrink-0"
            >
              Masuk
            </button>
          ) : (
            <button
              type="button"
              onClick={logout}
              className="p-1.5 rounded-lg text-[#747470] hover:text-[#141414] hover:bg-[#F8F7F4]"
              title="Keluar"
              aria-label="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen bg-[#F8F7F4] text-[#141414] flex flex-col lg:flex-row ${
        user.highContrastBorders ? '[&_*]:border-[#747470]/60' : ''
      }`}
    >
      {/* Desktop Compact Sidebar */}
      <aside className="hidden lg:block w-[240px] shrink-0 bg-white border-r border-[#E7E5E0] h-screen sticky top-0">
        {SidebarContent}
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E7E5E0] px-4 h-14 flex items-center justify-between">
        <SignovaLogo size="sm" onClick={() => setView('landing')} />
        <div className="flex items-center gap-2">
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#F8F7F4] border border-[#E7E5E0] text-[#343432]">
            {user.isGuest ? 'Tamu' : ROLE_LABELS[user.role]}
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg border border-[#E7E5E0] text-[#141414]"
            aria-label="Buka menu aplikasi"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-[270px] max-w-[85vw] bg-white h-full shadow-xl z-10 overflow-y-auto">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-9 py-6 lg:py-8 max-w-[1320px]">
        {children}
      </main>
    </div>
  );
};
