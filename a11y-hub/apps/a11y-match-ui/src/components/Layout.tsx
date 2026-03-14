import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { logout, getMe, type Me } from '../api/client';

export default function Layout() {
  const navigate = useNavigate();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    getMe()
      .then(setMe)
      .catch(() => setMe(null));
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <a href="#main" className="skip-link">
        Zum Hauptinhalt springen
      </a>
      <header role="banner" style={{ padding: '1rem', background: '#fff', borderBottom: '1px solid #ddd' }}>
        <nav aria-label="Hauptnavigation">
          <ul style={{ display: 'flex', gap: '1rem', listStyle: 'none', margin: 0, padding: 0, flexWrap: 'wrap', alignItems: 'center' }}>
            <li>
              <NavLink
                to="/trust-center"
                className={({ isActive }) => (isActive ? 'active' : '')}
                style={({ isActive }) => ({ fontWeight: isActive ? 'bold' : undefined })}
              >
                Trust Center
              </NavLink>
            </li>
            <li>
              <NavLink to="/projektboerse" style={({ isActive }) => ({ fontWeight: isActive ? 'bold' : undefined })}>
                Projektbörse
              </NavLink>
            </li>
            <li>
              <NavLink to="/marktplatz" style={({ isActive }) => ({ fontWeight: isActive ? 'bold' : undefined })}>
                Marktplatz
              </NavLink>
            </li>
            <li>
              <NavLink to="/app-sponsoring" style={({ isActive }) => ({ fontWeight: isActive ? 'bold' : undefined })}>
                App-Sponsoring
              </NavLink>
            </li>
            <li style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {me && (
                <span aria-live="polite">
                  Eingeloggt als {me.displayName || me.email} ({me.accountType})
                </span>
              )}
              <button type="button" onClick={handleLogout}>
                Abmelden
              </button>
            </li>
          </ul>
        </nav>
      </header>
      <main id="main" role="main" style={{ padding: '1.5rem', maxWidth: '50rem', margin: '0 auto' }}>
        <Outlet />
      </main>
    </>
  );
}
