import React from 'react';
import { AdminWorkspace } from './components/admin/AdminWorkspace';
import { AuthFlow } from './components/auth/AuthFlow';
import { CoachModule } from './components/coach/CoachModule';
import { CommunicateModule } from './components/communicate/CommunicateModule';
import { CommunityModule } from './components/community/CommunityModule';
import { DashboardView } from './components/dashboard/DashboardView';
import { LandingPage } from './components/landing/LandingPage';
import { AppShell } from './components/layout/AppShell';
import { LensModule } from './components/lens/LensModule';
import { PublicPages } from './components/public/PublicPages';
import { SettingsView } from './components/settings/SettingsView';
import { ValidatorWorkspace } from './components/validator/ValidatorWorkspace';
import { SignovaProvider, useSignova } from './context/SignovaContext';

function SignovaRouter() {
  const { view, activeModule, user } = useSignova();

  return (
    <div className={user.reducedMotion ? '[&_*]:!transition-none [&_*]:!animate-none' : ''}>
      {view === 'landing' && <LandingPage />}
      {view === 'auth' && <AuthFlow />}
      {(view === 'about' ||
        view === 'help' ||
        view === 'privacy' ||
        view === 'terms' ||
        view === 'ai-limitations') && <PublicPages />}

      {view === 'app' && (
        <AppShell>
          {activeModule === 'dashboard' && <DashboardView />}
          {activeModule === 'communicate' && <CommunicateModule />}
          {activeModule === 'coach' && <CoachModule />}
          {activeModule === 'lens' && <LensModule />}
          {activeModule === 'community' && <CommunityModule />}
          {activeModule === 'validator' && <ValidatorWorkspace />}
          {activeModule === 'admin' && <AdminWorkspace />}
          {activeModule === 'settings' && <SettingsView />}
        </AppShell>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SignovaProvider>
      <SignovaRouter />
    </SignovaProvider>
  );
}
