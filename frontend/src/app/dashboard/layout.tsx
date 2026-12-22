import { AuthGuard } from '@/components/layout/AuthGuard';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { DashboardLangProvider } from '@/features/dashboard/DashboardLangContext';

export const dynamic = 'force-dynamic';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <DashboardLangProvider>
        <DashboardShell>{children}</DashboardShell>
      </DashboardLangProvider>
    </AuthGuard>
  );
}
