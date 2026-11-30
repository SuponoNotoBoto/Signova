import React, { Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F7F4] p-6 text-sm text-[#595955]">
          Memuat ruang kerja Signova...
        </div>
      }
    >
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
