import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProjects, applyToProject, getApplicationStats, getCanMonetize, type Project } from '../api/client';

export default function Projektboerse() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [appStats, setAppStats] = useState<{ used: number; limit: number } | null>(null);
  const [canMonetize, setCanMonetize] = useState<{ canMonetize: boolean; trustStatus: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    getProjects({ status: 'open' })
      .then(({ projects: list }) => { if (!cancelled) setProjects(list); })
      .catch((e) => { if (!cancelled) setError(e instanceof Error ? e.message : 'Laden fehlgeschlagen'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getApplicationStats().catch(() => null), getCanMonetize().catch(() => null)])
      .then(([stats, monetize]) => {
        if (!cancelled) {
          setAppStats(stats ?? null);
          setCanMonetize(monetize ?? null);
        }
      });
    return () => { cancelled = true; };
  }, [message]);

  const handleApply = async (projectId: string) => {
    setApplyingId(projectId);
    setError(null);
    setMessage(null);
    try {
      await applyToProject(projectId);
      setMessage('Bewerbung wurde abgeschickt.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bewerbung fehlgeschlagen');
    } finally {
      setApplyingId(null);
    }
  };

  if (loading) return <p aria-live="polite">Lade Projekte…</p>;

  const atLimit = appStats != null && appStats.used >= appStats.limit;
  const notVerified = canMonetize !== null && !canMonetize.canMonetize;

  return (
    <section aria-labelledby="projektboerse-heading">
      <h1 id="projektboerse-heading">Projektbörse</h1>
      {error && (
        <div role="alert" aria-live="polite" style={{ color: '#b71c1c', marginBottom: '1rem' }}>
          {error}
        </div>
      )}
      {message && (
        <p role="status" aria-live="polite" style={{ color: '#1b5e20', marginBottom: '1rem' }}>
          {message}
        </p>
      )}

      {appStats != null && (
        <p role="status" aria-live="polite" style={{ marginBottom: '1rem' }}>
          <strong>Bewerbungen diesen Monat:</strong> {appStats.used} von {appStats.limit}
          {atLimit && (
            <span style={{ color: '#b71c1c', marginLeft: '0.5rem' }}>
              (Limit erreicht — Upgrade auf Premium für mehr.)
            </span>
          )}
        </p>
      )}
      {notVerified && (
        <div role="alert" style={{ marginBottom: '1rem', padding: '1rem', background: '#fff3e0', border: '1px solid #e65100', borderRadius: '0.25rem' }}>
          <p style={{ margin: 0 }}>
            Nur verifizierte Experten können sich bewerben (Status: {canMonetize?.trustStatus ?? '—'}).
          </p>
          <p style={{ margin: '0.5rem 0 0 0' }}>
            <Link to="/trust-center">Jetzt verifizieren</Link>
          </p>
        </div>
      )}

      <h2>Offene Ausschreibungen</h2>
      {projects.length === 0 ? (
        <p>Keine offenen Projekte.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {projects.map((p) => (
            <li
              key={p.id}
              style={{
                padding: '1rem',
                marginBottom: '1rem',
                background: '#fff',
                border: '1px solid #ddd',
                borderRadius: '0.25rem',
              }}
            >
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              {(p.budgetMin != null || p.budgetMax != null) && (
                <p>
                  Budget: {p.budgetMin != null && `${p.budgetMin} €`}
                  {p.budgetMin != null && p.budgetMax != null && ' – '}
                  {p.budgetMax != null && `${p.budgetMax} €`}
                </p>
              )}
              <button
                type="button"
                onClick={() => handleApply(p.id)}
                disabled={applyingId === p.id || atLimit || notVerified}
                aria-busy={applyingId === p.id}
              >
                {applyingId === p.id ? 'Wird beworben…' : 'Bewerbung abgeben'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
