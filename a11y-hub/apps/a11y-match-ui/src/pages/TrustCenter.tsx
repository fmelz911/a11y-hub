import { useEffect, useState, useRef } from 'react';
import { getProfileMe, getCanMonetize, createProfile, uploadVerification } from '../api/client';

function TrustStatusBadge({ status }: { status: string }) {
  const style =
    status === 'Verified'
      ? { background: '#1b5e20', color: '#fff' }
      : status === 'Rejected'
        ? { background: '#b71c1c', color: '#fff' }
        : { background: '#e65100', color: '#fff' };
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '0.25rem 0.5rem',
        borderRadius: '0.25rem',
        fontWeight: 'bold',
        ...style,
      }}
      aria-label={`Verifizierungsstatus: ${status}`}
    >
      {status === 'Verified' ? 'Verifiziert' : status === 'Rejected' ? 'Abgelehnt' : 'Ausstehend'}
    </span>
  );
}

export default function TrustCenter() {
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof getProfileMe>> | null>(null);
  const [canMonetize, setCanMonetize] = useState<Awaited<ReturnType<typeof getCanMonetize>> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [createLevel, setCreateLevel] = useState('');
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [p, c] = await Promise.all([getProfileMe(), getCanMonetize()]);
        if (!cancelled) {
          setProfile(p);
          setCanMonetize(c);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Laden fehlgeschlagen');
          setProfile(null);
          setCanMonetize(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createLevel) return;
    setCreating(true);
    setError(null);
    try {
      const p = await createProfile({ experienceLevel: createLevel });
      setProfile(p);
      const c = await getCanMonetize();
      setCanMonetize(c);
      setCreateLevel('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Profil konnte nicht angelegt werden');
    } finally {
      setCreating(false);
    }
  };

  const handleUploadVerification = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError('Bitte eine Datei auswählen.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const p = await uploadVerification(file);
      setProfile(p);
      const c = await getCanMonetize();
      setCanMonetize(c);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload fehlgeschlagen');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return <p aria-live="polite">Lade Profil…</p>;
  }

  return (
    <section aria-labelledby="trust-heading">
      <h1 id="trust-heading">Trust Center</h1>
      {error && (
        <div role="alert" aria-live="polite" style={{ color: '#b71c1c', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {profile ? (
        <>
          <h2>Dein Profil</h2>
          <dl>
            <dt>Erfahrungsstufe</dt>
            <dd>{profile.experienceLevel}</dd>
            <dt>Verifizierungsstatus</dt>
            <dd><TrustStatusBadge status={profile.trustStatus} /></dd>
            {profile.monetizationTier && (
              <>
                <dt>Monetarisierungs-Tier</dt>
                <dd>{profile.monetizationTier}</dd>
              </>
            )}
          </dl>
          {canMonetize !== null && (
            <div aria-live="polite" style={{ marginBottom: '1rem' }}>
              {canMonetize.canMonetize ? (
                <p style={{ color: '#1b5e20', fontWeight: 'bold' }}>
                  Verkauf freigeschaltet — Sie können in der Projektbörse Bewerbungen abgeben und auf dem Marktplatz verkaufen.
                </p>
              ) : (
                <>
                  <p style={{ marginBottom: '0.5rem' }}>
                    Verifizierung erforderlich für Projektbörse und Marktplatz-Verkauf.
                  </p>
                  {(profile.trustStatus === 'Pending' || profile.trustStatus === 'Rejected') && (
                    <form onSubmit={handleUploadVerification} aria-labelledby="verification-heading">
                      <h3 id="verification-heading">
                        {profile.trustStatus === 'Rejected'
                          ? 'Neues Verifizierungsdokument hochladen'
                          : 'Verifizierungsdokument hochladen'}
                      </h3>
                      <label htmlFor="verification-file">Dokument (z. B. Ausweis, Qualifikationsnachweis)</label>
                      <input
                        id="verification-file"
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,image/*"
                        disabled={uploading}
                        style={{ display: 'block', margin: '0.5rem 0' }}
                        aria-describedby="verification-hint"
                      />
                      <p id="verification-hint" style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>
                        {profile.trustStatus === 'Rejected'
                          ? 'Sie können ein neues Dokument einreichen. Unser Team prüft es erneut.'
                          : 'Nach dem Upload prüft unser Team Ihren Status (kann einige Tage dauern).'}
                      </p>
                      <button type="submit" disabled={uploading}>
                        {uploading ? 'Wird hochgeladen…' : 'Jetzt verifizieren'}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          <h2>Profil anlegen</h2>
          <p>Als Experte benötigst du ein Profil für Projektbörse und Marktplatz.</p>
          <form onSubmit={handleCreateProfile} aria-labelledby="create-profile-heading">
            <h3 id="create-profile-heading">Profil anlegen</h3>
            <label htmlFor="experience-level">Erfahrungsstufe</label>
            <select
              id="experience-level"
              value={createLevel}
              onChange={(e) => setCreateLevel(e.target.value)}
              required
              disabled={creating}
              style={{ display: 'block', marginBottom: '1rem', padding: '0.5rem' }}
            >
              <option value="">Bitte wählen</option>
              <option value="Junior">Junior</option>
              <option value="Senior">Senior</option>
              <option value="Professional">Professional</option>
            </select>
            <button type="submit" disabled={creating}>
              {creating ? 'Wird angelegt…' : 'Profil anlegen'}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
