import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import ErrorBoundary from '@/components/ErrorBoundary';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { TopBar } from '@/components/layout/TopBar';
import { Sidebar } from '@/components/layout/Sidebar';
import { BottomNav } from '@/components/layout/BottomNav';
import { LoginScreen } from '@/components/auth/LoginScreen';
import { LandingScreen } from '@/components/landing/LandingScreen';
import { useStore } from '@/lib/store';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { useRemoteData, getAuthToken } from '@/lib/api-client';
import { hydrateFromServer } from '@/lib/data-sync';
import { PageError } from '@/components/patterns/PageState';

// Lazy-loaded pages
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const BanksPage = lazy(() => import('@/pages/BanksPage'));
const TransactionsPage = lazy(() => import('@/pages/TransactionsPage'));
const IncomePage = lazy(() => import('@/pages/IncomePage'));
const BankingExpensesPage = lazy(() => import('@/pages/BankingExpensesPage'));
const EmployeesPage = lazy(() => import('@/pages/EmployeesPage'));
const DeadMoneyPage = lazy(() => import('@/pages/DeadMoneyPage'));
const ReportsPage = lazy(() => import('@/pages/ReportsPage'));
const CalendarPage = lazy(() => import('@/pages/CalendarPage'));
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'));
const TasksPage = lazy(() => import('@/pages/TasksPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <Spinner className="text-[#00D4FF]" />
    </div>
  );
}

function AppRouter() {
  const page = useStore((s) => s.currentPage);

  const pageMap: Record<string, React.ReactNode> = {
    dashboard: <DashboardPage />,
    banks: <BanksPage />,
    transactions: <TransactionsPage />,
    income: <IncomePage />,
    'banking-expenses': <BankingExpensesPage />,
    employees: <EmployeesPage />,
    'dead-money': <DeadMoneyPage />,
    reports: <ReportsPage />,
    calendar: <CalendarPage />,
    notifications: <NotificationsPage />,
    tasks: <TasksPage />,
    settings: <SettingsPage />,
  };

  return (
    <Suspense fallback={<PageLoader />}>
      {pageMap[page] ?? <DashboardPage />}
    </Suspense>
  );
}

function DataBootstrap({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(!useRemoteData());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!useRemoteData() || !getAuthToken()) {
      setReady(true);
      return;
    }
    hydrateFromServer()
      .then(() => setReady(true))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load data'));
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-[#0F1419] flex items-center justify-center p-6">
        <PageError message={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  if (!ready) return <PageLoader />;

  return <>{children}</>;
}

function AppShell() {
  const { authStage, setAuthStage } = useStore();

  if (authStage === 'landing') {
    return <LandingScreen onEnter={() => setAuthStage('login')} />;
  }

  if (authStage === 'login') {
    return (
      <LoginScreen
        onSuccess={() => setAuthStage('app')}
      />
    );
  }

  return (
    <DataBootstrap>
      <div className="min-h-screen bg-[#0F1419]">
        <TopBar />
        <div className="flex max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-6">
          <Sidebar />
          <main className="flex-1 py-4 lg:pl-4 min-w-0 pb-24 lg:pb-6">
            <AppRouter />
          </main>
        </div>
        <BottomNav />
      </div>
    </DataBootstrap>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider delayDuration={200}>
          <AppShell />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
