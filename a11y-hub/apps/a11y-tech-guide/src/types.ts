/**
 * A11y Tech Guide (Snacks) — Spiele-Datenmodell.
 * CPT "spiele", Taxonomien, Redaktions-Workflow.
 */

export const MEDIENART = ['Videospiel', 'Brett_Gesellschaft', 'Kleinkind'] as const;
export type Medienart = (typeof MEDIENART)[number];

export const ALTERSFREIGABE = [0, 6, 12, 16, 18] as const;
export type Altersfreigabe = (typeof ALTERSFREIGABE)[number];

export const SPIELBARKEIT_SEHEN = ['blind_spielbar', 'sehrest_benoetigt'] as const;
export type SpielbarkeitSehen = (typeof SPIELBARKEIT_SEHEN)[number];

export type TaxonomyType =
  | 'genre'
  | 'plattform'
  | 'spieltyp'
  | 'fokus_kleinkind'
  | 'barriere_feature';

export interface Term {
  id: string;
  taxonomy: TaxonomyType;
  slug: string;
  name: string;
}

export interface Game {
  id: string;
  title: string;
  kurzbeschreibung: string;
  medienart: Medienart;
  altersfreigabe: Altersfreigabe;
  spielbarkeit_sehen: SpielbarkeitSehen;
  bezug_quelle: string;
  multiplayer: boolean | null;
  spieleranzahl: string | null;
  spieldauer: string | null;
  komplexitaet: string | null;
  sprache_audio: string | null;
  hinweise_blind: string | null;
  taktiles_material: boolean | null;
  audio_only: boolean | null;
  published_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface GameWithTerms extends Game {
  terms: Term[];
}

/** E5-F1: Öffentliche Foren-Threads */
export interface ForumThread {
  id: string;
  title: string;
  authorUserId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ForumPost {
  id: string;
  threadId: string;
  authorUserId: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

/** AFO-902/903/905: App-Listing; AFO-904: premium_until für Sponsoring */
export interface App {
  id: string;
  title: string;
  description: string;
  vendorUserId: string;
  status: 'draft' | 'published';
  complianceDocumentPath: string | null;
  publishedAt: string | null;
  premiumUntil: string | null;
  createdAt: string;
  updatedAt: string;
}
