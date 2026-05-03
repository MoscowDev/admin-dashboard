import { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { useToast } from './hooks/useToast.js';
import { ToastStack } from './components/ui/index.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import Header  from './components/layout/Header.jsx';
import LoginPage        from './pages/LoginPage.jsx';
import DashboardPage    from './pages/DashboardPage.jsx';
import ProductsPage     from './pages/ProductsPage.jsx';
import OrdersPage       from './pages/OrdersPage.jsx';
import TransactionsPage from './pages/TransactionsPage.jsx';
import UsersPage        from './pages/UsersPage.jsx';

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { height: 100%; }
  body { background: #060606; color: #d0d0d0; font-family: 'DM Mono', monospace; overflow: hidden; }
  input, select, textarea, button { font-family: 'DM Mono', monospace; }
  input::placeholder { color: #2a2a2a; }
  ::-webkit-scrollbar { width: 3px; height: 3px; }
  ::-webkit-scrollbar-track { background: #0a0a0a; }
  ::-webkit-scrollbar-thumb { background: #1c1c1c; border-radius: 4px; }
  button { transition: opacity 0.12s; }
  button:hover:not(:disabled) { opacity: 0.82; }
  button:disabled { cursor: not-allowed; }
  @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes spin { to { transform: rotate(360deg); } }
`;

const PAGES = ['dashboard', 'products', 'orders', 'transactions', 'users'];

function AdminShell() {
  const [page,       setPage]      = useState('dashboard');
  const [collapsed,  setCollapsed] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { toasts, toast, dismiss } = useToast();

  useEffect(() => {
    const handler = () => toast('Session expired. Please sign in again.', 'error');
    window.addEventListener('unauthorized', handler);
    return () => window.removeEventListener('unauthorized', handler);
  }, [toast]);

  const handleNav     = useCallback((p) => { if (PAGES.includes(p)) setPage(p); }, []);
  const handleRefresh = useCallback(() => { setRefreshKey(k => k + 1); toast('Data refreshed', 'info'); }, [toast]);

  const pageProps = { toast, key: refreshKey };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar active={page} onNav={handleNav} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <Header page={page} onRefresh={handleRefresh} />
        <main style={{ flex: 1, overflowY: 'auto', padding: '24px 28px' }}>
          {page === 'dashboard'    && <DashboardPage    {...pageProps} />}
          {page === 'products'     && <ProductsPage     {...pageProps} />}
          {page === 'orders'       && <OrdersPage       {...pageProps} />}
          {page === 'transactions' && <TransactionsPage {...pageProps} />}
          {page === 'users'        && <UsersPage        {...pageProps} />}
        </main>
      </div>
      <ToastStack toasts={toasts} dismiss={dismiss} />
    </div>
  );
}

function AuthGate() {
  const { isAuth } = useAuth();
  return isAuth ? <AdminShell /> : <LoginPage />;
}

export default function App() {
  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <AuthProvider>
        <AuthGate />
      </AuthProvider>
    </>
  );
}
