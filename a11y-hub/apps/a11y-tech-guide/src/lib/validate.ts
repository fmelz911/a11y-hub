/**
 * Validierung Spiele (Snacks) — Pflichtfelder, Kurzbeschreibung, Taxonomien nach Medienart.
 */
import type { Medienart, TaxonomyType } from '../types.js';
import { getTermsByTaxonomy } from '../db/store.js';

const KURZBESCHREIBUNG_MIN = 280;
const KURZBESCHREIBUNG_MAX = 500;

export interface ValidationError {
  field: string;
  message: string;
}

export async function validateGameBody(
  body: Record<string, unknown>,
  medienart: Medienart,
  termIds: string[]
): Promise<ValidationError[]> {
  const errors: ValidationError[] = [];

  const kurzbeschreibung = typeof body.kurzbeschreibung === 'string' ? body.kurzbeschreibung : '';
  if (kurzbeschreibung.length < KURZBESCHREIBUNG_MIN) {
    errors.push({
      field: 'kurzbeschreibung',
      message: `Mindestens ${KURZBESCHREIBUNG_MIN} Zeichen (aktuell ${kurzbeschreibung.length})`,
    });
  }
  if (kurzbeschreibung.length > KURZBESCHREIBUNG_MAX) {
    errors.push({
      field: 'kurzbeschreibung',
      message: `Maximal ${KURZBESCHREIBUNG_MAX} Zeichen (aktuell ${kurzbeschreibung.length})`,
    });
  }

  const allowedTaxonomies: TaxonomyType[] = ['barriere_feature'];
  if (medienart === 'Videospiel') {
    allowedTaxonomies.push('genre', 'plattform');
  } else if (medienart === 'Brett_Gesellschaft') {
    allowedTaxonomies.push('spieltyp');
  } else if (medienart === 'Kleinkind') {
    allowedTaxonomies.push('fokus_kleinkind');
  }

  const allTerms = await Promise.all(
    allowedTaxonomies.map((t) => getTermsByTaxonomy(t).then((list) => ({ taxonomy: t, terms: list })))
  );
  const validTermIds = new Set<string>();
  const termToTaxonomy: Record<string, TaxonomyType> = {};
  for (const { taxonomy, terms } of allTerms) {
    for (const t of terms) {
      validTermIds.add(t.id);
      termToTaxonomy[t.id] = taxonomy;
    }
  }
  const usedTaxonomies = new Set<TaxonomyType>();
  for (const tid of termIds) {
    if (!validTermIds.has(tid)) {
      errors.push({ field: 'termIds', message: `Ungültige oder nicht erlaubte Term-ID: ${tid}` });
    } else {
      usedTaxonomies.add(termToTaxonomy[tid]);
    }
  }
  if (medienart === 'Videospiel') {
    if (!usedTaxonomies.has('genre')) {
      errors.push({ field: 'termIds', message: 'Videospiel: mindestens ein Genre erforderlich' });
    }
    if (!usedTaxonomies.has('plattform')) {
      errors.push({ field: 'termIds', message: 'Videospiel: mindestens eine Plattform erforderlich' });
    }
  } else if (medienart === 'Brett_Gesellschaft') {
    if (!usedTaxonomies.has('spieltyp')) {
      errors.push({ field: 'termIds', message: 'Brett/Gesellschaft: mindestens ein Spieltyp erforderlich' });
    }
  } else if (medienart === 'Kleinkind') {
    if (!usedTaxonomies.has('fokus_kleinkind')) {
      errors.push({ field: 'termIds', message: 'Kleinkind: mindestens ein Fokus erforderlich' });
    }
  }

  return errors;
}

export function validateGameBodySync(
  body: Record<string, unknown>
): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!body.title || typeof body.title !== 'string' || body.title.trim().length === 0) {
    errors.push({ field: 'title', message: 'Titel ist erforderlich' });
  }
  const kurzbeschreibung = typeof body.kurzbeschreibung === 'string' ? body.kurzbeschreibung : '';
  if (kurzbeschreibung.length < KURZBESCHREIBUNG_MIN) {
    errors.push({
      field: 'kurzbeschreibung',
      message: `Mindestens ${KURZBESCHREIBUNG_MIN} Zeichen`,
    });
  }
  if (kurzbeschreibung.length > KURZBESCHREIBUNG_MAX) {
    errors.push({
      field: 'kurzbeschreibung',
      message: `Maximal ${KURZBESCHREIBUNG_MAX} Zeichen`,
    });
  }
  if (!['Videospiel', 'Brett_Gesellschaft', 'Kleinkind'].includes(String(body.medienart))) {
    errors.push({ field: 'medienart', message: 'medienart muss Videospiel, Brett_Gesellschaft oder Kleinkind sein' });
  }
  const age = Number(body.altersfreigabe);
  if (![0, 6, 12, 16, 18].includes(age)) {
    errors.push({ field: 'altersfreigabe', message: 'altersfreigabe muss 0, 6, 12, 16 oder 18 sein' });
  }
  if (!['blind_spielbar', 'sehrest_benoetigt'].includes(String(body.spielbarkeit_sehen))) {
    errors.push({ field: 'spielbarkeit_sehen', message: 'spielbarkeit_sehen muss blind_spielbar oder sehrest_benoetigt sein' });
  }
  if (!body.bezug_quelle || typeof body.bezug_quelle !== 'string' || body.bezug_quelle.trim().length === 0) {
    errors.push({ field: 'bezug_quelle', message: 'Bezug/Quelle ist erforderlich' });
  }
  return errors;
}
