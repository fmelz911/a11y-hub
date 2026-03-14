import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import TrustCenter from './pages/TrustCenter';
import Projektboerse from './pages/Projektboerse';
import Marktplatz from './pages/Marktplatz';
import AppSponsoring from './pages/AppSponsoring';
import { isLoggedIn } from './api/client';

function RequireAuth({ children }: { children: React.ReactNode }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/trust-center" replace />} />
        <Route path="trust-center" element={<TrustCenter />} />
        <Route path="projektboerse" element={<Projektboerse />} />
        <Route path="marktplatz" element={<Marktplatz />} />
        <Route path="app-sponsoring" element={<AppSponsoring />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
