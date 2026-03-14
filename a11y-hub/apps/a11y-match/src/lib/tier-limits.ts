/**
 * AFO-204: Bewerbungen pro Monat nach Monetarisierungs-Tier.
 */
import type { MonetizationTier } from '../types.js';

export const APPLICATIONS_PER_MONTH: Record<MonetizationTier, number> = {
  Free: 3,
  Premium: 10,
};
