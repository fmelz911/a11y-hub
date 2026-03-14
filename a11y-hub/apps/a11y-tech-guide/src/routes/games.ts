/**
 * Spiele-API (Snacks) — CRUD, Taxonomien, Redaktions-Workflow.
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import {
  createGame,
  getGameById,
  listGamesWithTotal,
  updateGame,
  publishGame,
  getTermsByTaxonomy,
  getAllTerms,
} from '../db/store.js';
import { verifyToken, getBearerToken } from '../lib/auth.js';
import { validateGameBody, validateGameBodySync } from '../lib/validate.js';
import type { Medienart, Altersfreigabe, SpielbarkeitSehen } from '../types.js';

export async function gamesRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  app.addHook('preHandler', async (req, reply) => {
    const path = (req as { url?: string }).url?.split('?')[0] || '';
    if (req.method === 'GET' && (path === '/api/v1/games' || path.startsWith('/api/v1/games/') && path !== '/api/v1/games')) {
      const isList = path === '/api/v1/games';
      const isDetail = path.match(/^\/api\/v1\/games\/[^/]+$/);
      if (isList || isDetail) return; // no auth for read
    }
    if (path.startsWith('/api/v1/terms')) return;
    if (path.startsWith('/api/v1/games')) {
      const token = getBearerToken(req.headers.authorization);
      const payload = token ? await verifyToken(token) : null;
      if (!payload) {
        return reply.status(401).send({ error: 'Unauthorized', message: 'Valid Bearer token required' });
      }
      (req as { user?: { sub: string } }).user = payload;
    }
  });

  // GET /api/v1/terms — alle Taxonomien (für Facetten-UI)
  app.get('/terms', async (_req, reply) => {
    const terms = await getAllTerms();
    const byTaxonomy: Record<string, { id: string; slug: string; name: string }[]> = {};
    for (const t of terms) {
      if (!byTaxonomy[t.taxonomy]) byTaxonomy[t.taxonomy] = [];
      byTaxonomy[t.taxonomy].push({ id: t.id, slug: t.slug, name: t.name });
    }
    return reply.send(byTaxonomy);
  });

  app.get<{ Querystring: { taxonomy?: string } }>('/terms/by-taxonomy', async (req, reply) => {
    const { taxonomy } = req.query;
    if (!taxonomy) {
      return reply.status(400).send({ error: 'ValidationError', message: 'taxonomy query required' });
    }
    const terms = await getTermsByTaxonomy(taxonomy as 'genre' | 'plattform' | 'spieltyp' | 'fokus_kleinkind' | 'barriere_feature');
    return reply.send({ terms });
  });

  // GET /api/v1/games — Facettensuche (Snacks E3-F4): medienart, altersfreigabe, spielbarkeit_sehen, termIds, published; total für "X Ergebnisse" (ARIA Live)
  app.get<{
    Querystring: {
      medienart?: string;
      altersfreigabe?: string;
      spielbarkeit_sehen?: string;
      published?: string;
      termIds?: string;
      limit?: string;
      offset?: string;
    };
  }>('/games', async (req, reply) => {
    const { medienart, altersfreigabe, spielbarkeit_sehen, published, termIds, limit, offset } =
      req.query;
    const termIdList =
      termIds && termIds.trim() ? termIds.split(',').map((id) => id.trim()).filter(Boolean) : undefined;
    const { games, total } = await listGamesWithTotal({
      medienart: medienart as Medienart | undefined,
      altersfreigabe: altersfreigabe != null && altersfreigabe !== '' ? Number(altersfreigabe) as Altersfreigabe : undefined,
      spielbarkeit_sehen: spielbarkeit_sehen as SpielbarkeitSehen | undefined,
      publishedOnly: published === 'true',
      termIds: termIdList,
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
    });
    return reply.send({ games, total });
  });

  // GET /api/v1/games/:id
  app.get<{ Params: { id: string } }>('/games/:id', async (req, reply) => {
    const game = await getGameById(req.params.id);
    if (!game) {
      return reply.status(404).send({ error: 'Not Found', message: 'Spiel nicht gefunden' });
    }
    return reply.send(game);
  });

  // POST /api/v1/games — Anlegen (Draft), Autor
  app.post<{
    Body: Record<string, unknown>;
  }>('/games', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const body = req.body ?? {};
    const syncErrors = validateGameBodySync(body);
    if (syncErrors.length) {
      return reply.status(400).send({ error: 'ValidationError', errors: syncErrors });
    }
    const termIds = Array.isArray(body.termIds) ? (body.termIds as string[]) : [];
    const medienart = body.medienart as Medienart;
    const asyncErrors = await validateGameBody(body, medienart, termIds);
    if (asyncErrors.length) {
      return reply.status(400).send({ error: 'ValidationError', errors: asyncErrors });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const game = await createGame(
      id,
      {
        title: String(body.title).trim(),
        kurzbeschreibung: String(body.kurzbeschreibung).trim(),
        medienart,
        altersfreigabe: Number(body.altersfreigabe) as Altersfreigabe,
        spielbarkeit_sehen: body.spielbarkeit_sehen as SpielbarkeitSehen,
        bezug_quelle: String(body.bezug_quelle).trim(),
        multiplayer: body.multiplayer != null ? Boolean(body.multiplayer) : undefined,
        spieleranzahl: body.spieleranzahl != null ? String(body.spieleranzahl) : undefined,
        spieldauer: body.spieldauer != null ? String(body.spieldauer) : undefined,
        komplexitaet: body.komplexitaet != null ? String(body.komplexitaet) : undefined,
        sprache_audio: body.sprache_audio != null ? String(body.sprache_audio) : undefined,
        hinweise_blind: body.hinweise_blind != null ? String(body.hinweise_blind) : undefined,
        taktiles_material: body.taktiles_material != null ? Boolean(body.taktiles_material) : undefined,
        audio_only: body.audio_only != null ? Boolean(body.audio_only) : undefined,
        created_by: user.sub,
      },
      termIds,
      now
    );
    return reply.status(201).send(game);
  });

  // PATCH /api/v1/games/:id — Update (Draft), Autor/Redakteur
  app.patch<{
    Params: { id: string };
    Body: Record<string, unknown>;
  }>('/games/:id', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const existing = await getGameById(req.params.id);
    if (!existing) {
      return reply.status(404).send({ error: 'Not Found', message: 'Spiel nicht gefunden' });
    }
    const body = req.body ?? {};
    const medienart = (body.medienart as Medienart) ?? existing.medienart;
    const termIds = body.termIds !== undefined && Array.isArray(body.termIds) ? (body.termIds as string[]) : null;
    if (body.kurzbeschreibung !== undefined || body.title !== undefined || body.medienart !== undefined) {
      const syncErrors = validateGameBodySync({ ...existing, ...body });
      if (syncErrors.length) {
        return reply.status(400).send({ error: 'ValidationError', errors: syncErrors });
      }
    }
    if (termIds !== null) {
      const asyncErrors = await validateGameBody(
        { ...body, medienart },
        medienart,
        termIds
      );
      if (asyncErrors.length) {
        return reply.status(400).send({ error: 'ValidationError', errors: asyncErrors });
      }
    }
    const now = new Date().toISOString();
    const data: Parameters<typeof updateGame>[1] = {};
    if (body.title !== undefined) data.title = String(body.title).trim();
    if (body.kurzbeschreibung !== undefined) data.kurzbeschreibung = String(body.kurzbeschreibung).trim();
    if (body.medienart !== undefined) data.medienart = body.medienart as Medienart;
    if (body.altersfreigabe !== undefined) data.altersfreigabe = Number(body.altersfreigabe) as Altersfreigabe;
    if (body.spielbarkeit_sehen !== undefined) data.spielbarkeit_sehen = body.spielbarkeit_sehen as SpielbarkeitSehen;
    if (body.bezug_quelle !== undefined) data.bezug_quelle = String(body.bezug_quelle).trim();
    if (body.multiplayer !== undefined) data.multiplayer = Boolean(body.multiplayer);
    if (body.spieleranzahl !== undefined) data.spieleranzahl = String(body.spieleranzahl);
    if (body.spieldauer !== undefined) data.spieldauer = String(body.spieldauer);
    if (body.komplexitaet !== undefined) data.komplexitaet = String(body.komplexitaet);
    if (body.sprache_audio !== undefined) data.sprache_audio = String(body.sprache_audio);
    if (body.hinweise_blind !== undefined) data.hinweise_blind = String(body.hinweise_blind);
    if (body.taktiles_material !== undefined) data.taktiles_material = Boolean(body.taktiles_material);
    if (body.audio_only !== undefined) data.audio_only = Boolean(body.audio_only);
    const updated = await updateGame(req.params.id, data, termIds, now);
    return reply.send(updated);
  });

  // POST /api/v1/games/:id/publish — Redakteur (Veröffentlichen)
  app.post<{ Params: { id: string } }>('/games/:id/publish', async (req, reply) => {
    const _user = (req as { user?: { sub: string } }).user;
    if (!_user) return reply.status(401).send({ error: 'Unauthorized' });
    const game = await getGameById(req.params.id);
    if (!game) {
      return reply.status(404).send({ error: 'Not Found', message: 'Spiel nicht gefunden' });
    }
    if (game.published_at) {
      return reply.status(400).send({ error: 'Conflict', message: 'Spiel ist bereits veröffentlicht' });
    }
    const now = new Date().toISOString();
    const published = await publishGame(req.params.id, now);
    return reply.send(published);
  });
}
