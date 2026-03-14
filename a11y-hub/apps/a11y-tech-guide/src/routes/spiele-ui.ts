/**
 * E3-F6: Minimale Spiele-UI — Breadcrumbs, Leerzustand „Alle Filter löschen“, ARIA „X Ergebnisse“.
 * Snacks; eine HTML-Seite, die GET /api/v1/games nutzt.
 */
import type { FastifyInstance } from 'fastify';

const HTML_PAGE = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Spiele — A11y Tech Guide</title>
  <style>
    .filters { display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-end; margin: 1rem 0; padding: 1rem; background: #f5f5f5; border-radius: 0.25rem; }
    .filters label { display: flex; flex-direction: column; gap: 0.25rem; }
    .filters select { padding: 0.35rem 0.5rem; min-width: 10rem; }
    .clear-filters-wrap { margin: 0.5rem 0; }
  </style>
</head>
<body>
  <a href="#main" class="skip-link">Zum Hauptinhalt springen</a>
  <header role="banner">
    <nav aria-label="Breadcrumb" id="breadcrumb">
      <ol itemscope itemtype="https://schema.org/BreadcrumbList" style="list-style:none;display:flex;gap:0.5rem;padding:1rem;margin:0;">
        <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
          <a itemprop="item" href="/spiele"><span itemprop="name">Start</span></a><meta itemprop="position" content="1" />
        </li>
        <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
          <span itemprop="name" id="breadcrumb-medienart">Spiele</span>
          <meta itemprop="position" content="2" />
        </li>
      </ol>
    </nav>
  </header>
  <main id="main" role="main" style="padding:1rem;max-width:50rem;margin:0 auto;">
    <h1>Spiele</h1>
    <form id="filter-form" class="filters" method="get" action="/spiele" aria-label="Filter">
      <input type="hidden" name="published" value="true" />
      <label>Medienart
        <select name="medienart" id="filter-medienart">
          <option value="">Alle</option>
          <option value="Videospiel">Videospiel</option>
          <option value="Brett_Gesellschaft">Brett & Gesellschaft</option>
          <option value="Kleinkind">Kleinkind</option>
        </select>
      </label>
      <label>Altersfreigabe
        <select name="altersfreigabe" id="filter-altersfreigabe">
          <option value="">Alle</option>
          <option value="0">0</option>
          <option value="6">6</option>
          <option value="12">12</option>
          <option value="16">16</option>
          <option value="18">18</option>
        </select>
      </label>
      <label>Spielbarkeit (Sehen)
        <select name="spielbarkeit_sehen" id="filter-spielbarkeit">
          <option value="">Alle</option>
          <option value="blind_spielbar">Blind spielbar</option>
          <option value="sehrest_benoetigt">Sehrest nötig</option>
        </select>
      </label>
      <label>Barriere-Feature
        <select name="termIds" id="filter-termIds">
          <option value="">Alle</option>
        </select>
      </label>
      <button type="submit">Filter anwenden</button>
    </form>
    <p aria-live="polite" aria-atomic="true" id="result-count">Lade…</p>
    <div class="clear-filters-wrap" id="clear-filters-wrap" hidden>
      <a href="/spiele" id="clear-filters">Alle Filter löschen</a>
    </div>
    <div id="empty-state" hidden>
      <p>Keine Treffer.</p>
    </div>
    <ul id="game-list" style="list-style:none;padding:0;" aria-label="Spieleliste"></ul>
  </main>
  <script>
(function() {
  function escapeHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  var params = new URLSearchParams(location.search);
  var medienart = params.get('medienart') || '';
  var breadcrumbMedienart = document.getElementById('breadcrumb-medienart');
  breadcrumbMedienart.textContent = medienart || 'Spiele';
  if (medienart) {
    var ol = document.querySelector('#breadcrumb ol');
    var li = document.createElement('li');
    li.setAttribute('itemprop', 'itemListElement');
    li.setAttribute('itemscope', '');
    li.setAttribute('itemtype', 'https://schema.org/ListItem');
    li.innerHTML = '<span itemprop="name">' + escapeHtml(medienart) + '</span><meta itemprop="position" content="3" />';
    ol.appendChild(li);
  }
  var countEl = document.getElementById('result-count');
  var listEl = document.getElementById('game-list');
  var emptyEl = document.getElementById('empty-state');
  var clearWrap = document.getElementById('clear-filters-wrap');
  function hasAnyFilter() {
    return params.get('medienart') || params.get('altersfreigabe') || params.get('spielbarkeit_sehen') || params.get('termIds');
  }
  function setFormFromParams() {
    document.getElementById('filter-medienart').value = params.get('medienart') || '';
    document.getElementById('filter-altersfreigabe').value = params.get('altersfreigabe') || '';
    document.getElementById('filter-spielbarkeit').value = params.get('spielbarkeit_sehen') || '';
    document.getElementById('filter-termIds').value = params.get('termIds') || '';
  }
  function buildGamesUrl() {
    var qs = [];
    if (params.get('medienart')) qs.push('medienart=' + encodeURIComponent(params.get('medienart')));
    if (params.get('altersfreigabe')) qs.push('altersfreigabe=' + encodeURIComponent(params.get('altersfreigabe')));
    if (params.get('spielbarkeit_sehen')) qs.push('spielbarkeit_sehen=' + encodeURIComponent(params.get('spielbarkeit_sehen')));
    if (params.get('termIds')) qs.push('termIds=' + encodeURIComponent(params.get('termIds')));
    return '/api/v1/games?published=true' + (qs.length ? '&' + qs.join('&') : '');
  }
  function renderGames(data) {
    var total = data.total != null ? data.total : (data.games && data.games.length) || 0;
    countEl.textContent = total === 0 ? 'Keine Ergebnisse.' : total + ' Ergebnis' + (total === 1 ? '' : 'se') + '.';
    clearWrap.hidden = !hasAnyFilter();
    if (total === 0) {
      emptyEl.hidden = false;
      listEl.innerHTML = '';
    } else {
      emptyEl.hidden = true;
      listEl.innerHTML = (data.games || []).map(function(g) {
        return '<li><a href="/api/v1/games/' + escapeHtml(g.id) + '">' + escapeHtml(g.title || g.id) + '</a></li>';
      }).join('');
    }
  }
  setFormFromParams();
  fetch('/api/v1/terms')
    .then(function(r) { return r.json(); })
    .then(function(byTaxonomy) {
      var sel = document.getElementById('filter-termIds');
      var terms = byTaxonomy.barriere_feature || [];
      terms.forEach(function(t) {
        var opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = t.name || t.slug || t.id;
        sel.appendChild(opt);
      });
      setFormFromParams();
    })
    .catch(function() { setFormFromParams(); });
  fetch(buildGamesUrl())
    .then(function(r) { return r.json(); })
    .then(renderGames)
    .catch(function() {
      countEl.textContent = 'Fehler beim Laden.';
      clearWrap.hidden = false;
      emptyEl.hidden = true;
    });
})();
  </script>
</body>
</html>`;

export async function spieleUiRoutes(app: FastifyInstance) {
  app.get('/spiele', async (_req, reply) => {
    return reply.type('text/html; charset=utf-8').send(HTML_PAGE);
  });
}
