/**
 * E5-F1: Minimale Foren-UI — Thread-Liste, Thread-Detail mit Posts.
 */
import type { FastifyInstance } from 'fastify';
import { getForumThreadById, listForumPostsByThread } from '../db/store.js';

function escapeHtml(s: string): string {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const LIST_HTML = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Foren — A11y Tech Guide</title>
</head>
<body>
  <a href="#main" class="skip-link">Zum Hauptinhalt springen</a>
  <header role="banner">
    <nav aria-label="Breadcrumb">
      <ol style="list-style:none;display:flex;gap:0.5rem;padding:1rem;margin:0;">
        <li><a href="/foren">Foren</a></li>
      </ol>
    </nav>
  </header>
  <main id="main" role="main" style="padding:1rem;max-width:50rem;margin:0 auto;">
    <h1>Foren</h1>
    <p aria-live="polite" id="status">Lade Threads…</p>
    <ul id="thread-list" style="list-style:none;padding:0;" aria-label="Thread-Liste"></ul>
    <p id="login-hint" style="margin-top:1rem;color:#666;">Zum Erstellen von Threads und Beiträgen bitte im B2B-Bereich anmelden und API nutzen.</p>
  </main>
  <script>
(function() {
  var status = document.getElementById('status');
  var list = document.getElementById('thread-list');
  fetch('/api/v1/forum/threads')
    .then(function(r) { return r.json(); })
    .then(function(data) {
      var threads = data.threads || [];
      status.textContent = threads.length + ' Thread' + (threads.length === 1 ? '' : 's') + '.';
      list.innerHTML = threads.length === 0 ? '<li>Noch keine Threads.</li>' : threads.map(function(t) {
        return '<li style="margin-bottom:0.5rem;"><a href="/foren/' + t.id + '">' + escapeHtml(t.title) + '</a></li>';
      }).join('');
    })
    .catch(function() { status.textContent = 'Fehler beim Laden.'; });
  function escapeHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
})();
  </script>
</body>
</html>`;

export async function forenUiRoutes(app: FastifyInstance) {
  app.get('/foren', async (_req, reply) => {
    return reply.type('text/html; charset=utf-8').send(LIST_HTML);
  });

  app.get<{ Params: { threadId: string } }>('/foren/:threadId', async (req, reply) => {
    const thread = await getForumThreadById(req.params.threadId);
    if (!thread) {
      return reply.type('text/html; charset=utf-8').send(`
<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"/><title>Thread</title></head><body>
<p>Thread nicht gefunden.</p>
<p><a href="/foren">Zurück zu Foren</a></p>
</body></html>`);
    }
    const posts = await listForumPostsByThread(thread.id);
    const postsHtml =
      posts.length === 0
        ? '<p>Noch keine Beiträge.</p>'
        : '<ul style="list-style:none;padding:0;">' +
          posts
            .map(
              (p) =>
                '<li style="padding:0.75rem;margin-bottom:0.5rem;border:1px solid #eee;border-radius:0.25rem;"><p>' +
                escapeHtml(p.body) +
                '</p><small>Autor: ' +
                escapeHtml(p.authorUserId) +
                ' — ' +
                escapeHtml(p.createdAt) +
                '</small></li>'
            )
            .join('') +
          '</ul>';
    const html = `<!DOCTYPE html>
<html lang="de">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><title>${escapeHtml(thread.title)} — Foren</title></head>
<body>
<a href="#main" class="skip-link">Zum Hauptinhalt springen</a>
<header role="banner"><nav aria-label="Breadcrumb"><ol style="list-style:none;display:flex;gap:0.5rem;padding:1rem;margin:0;">
<li><a href="/foren">Foren</a></li><li>${escapeHtml(thread.title)}</li>
</ol></nav></header>
<main id="main" role="main" style="padding:1rem;max-width:50rem;margin:0 auto;">
<h1>${escapeHtml(thread.title)}</h1>
<section aria-labelledby="posts-heading"><h2 id="posts-heading">Beiträge</h2>
${postsHtml}
</section>
<p><a href="/foren">Zurück zu Foren</a></p>
</main>
</body></html>`;
    return reply.type('text/html; charset=utf-8').send(html);
  });
}
