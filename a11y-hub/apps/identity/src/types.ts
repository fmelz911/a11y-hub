/**
 * Identity domain types — aligned with ADR-001.
 * Team Badfellas / @a11y-hub/identity
 */

export const ACCOUNT_TYPES = [
  'Auftraggeber',
  'Experte',
  'Influencer',
  'Endnutzer',
  'TechVendor', // AFO-901: Software-Hersteller für App-Marktplatz
] as const;

export type AccountType = (typeof ACCOUNT_TYPES)[number];

export interface RegisterBody {
  email: string;
  password: string;
  accountType: AccountType;
  displayName?: string;
}

export interface Account {
  id: string;
  email: string;
  accountType: AccountType;
  displayName?: string;
  createdAt: string; // ISO8601
}

export interface IdentityUserRegisteredEvent {
  userId: string;
  email: string;
  accountType: AccountType;
  occurredAt: string; // ISO8601
}

/** Cookie/Consent (DSGVO E1-F3): notwendig, Präferenzen, Statistik, Marketing. */
export interface ConsentPreferences {
  necessary: boolean;
  preferences: boolean;
  statistics: boolean;
  marketing: boolean;
}

export interface ConsentRecord extends ConsentPreferences {
  id: string;
  userId?: string;
  consentToken?: string;
  createdAt: string;
  updatedAt: string;
}
