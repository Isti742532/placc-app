import React, { useEffect } from 'react';
import { useAuth } from './hooks/useAuth';
import { useIsMobile } from './hooks/useIsMobile';
import { listenForegroundMessages } from './services/push';
import LoginView from './views/LoginView';
import AdminLayout from './adminLayouts/AdminLayout';
import UserDesktopLayout from './usersLayouts/UserDesktopLayout';
import MobileLayout from './mobileLayouts/MobileLayout';
import { parseWorkerRole } from './utils/workerUtils';

export default function App() {
  const { session, loading, error, login, logout } = useAuth();
  const isMobile = useIsMobile(1024);

  useEffect(() => {
    if (!session) return;
    const unsubscribe = listenForegroundMessages((payload) => {
      console.log('Előtérben érkezett push:', payload);
    });
    return () => unsubscribe();
  }, [session]);

  if (loading && !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!session) {
    return <LoginView onLogin={login} error={error} loading={loading} />;
  }

  const { isAdmin } = parseWorkerRole(session.user);

  if (isAdmin) {
    return <AdminLayout session={session} onLogout={logout} />;
  }

  return isMobile ? (
    <MobileLayout session={session} onLogout={logout} />
  ) : (
    <UserDesktopLayout session={session} onLogout={logout} />
  );
}
