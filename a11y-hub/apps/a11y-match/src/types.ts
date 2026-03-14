/**
 * A11y Match (Rockstars) — Trust Center, Profile.
 * AFO-801, AFO-803, AFO-805, AFO-808, TC-810-1.
 */

export const EXPERIENCE_LEVELS = ['Junior', 'Senior', 'Professional'] as const;
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const TRUST_STATUSES = ['Pending', 'Verified', 'Rejected'] as const;
export type TrustStatus = (typeof TRUST_STATUSES)[number];

export const MONETIZATION_TIERS = ['Free', 'Premium'] as const;
export type MonetizationTier = (typeof MONETIZATION_TIERS)[number];

export interface Profile {
  id: string;
  userId: string;
  experienceLevel: ExperienceLevel;
  trustStatus: TrustStatus;
  monetizationTier: MonetizationTier;
  verificationDocumentPath: string | null;
  verificationSubmittedAt: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

/** AFO-201: Ausschreibung durch Auftraggeber */
export interface Project {
  id: string;
  title: string;
  description: string;
  createdBy: string; // user_id Auftraggeber
  status: 'open' | 'closed' | 'assigned';
  budgetMin?: number | null;
  budgetMax?: number | null;
  deadline?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** AFO-203, AFO-204: Bewerbung; AFO-401: bei Annahme Maklergebühr */
export interface Application {
  id: string;
  projectId: string;
  applicantUserId: string;
  status: 'pending' | 'accepted' | 'rejected';
  message?: string | null;
  brokerFeeAmount?: number | null; // gesetzt bei accepted (AFO-401)
  createdAt: string;
  updatedAt: string;
}

/** AFO-701, AFO-810: Digitale Güter; AFO-904: Premium-Platzierung für Apps */
export const PRODUCT_TYPES = ['course', 'template', 'AppSponsoring'] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export interface Product {
  id: string;
  title: string;
  description: string;
  productType: ProductType;
  priceCents: number;
  createdBy: string; // user_id Verkäufer
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
}

/** AFO-704: Kauf mit Split; AFO-904: appId bei AppSponsoring */
export interface Order {
  id: string;
  productId: string;
  buyerUserId: string;
  amountCents: number;
  platformFeeCents: number;
  sellerAmountCents: number;
  sellerUserId: string;
  status: 'pending' | 'completed' | 'failed';
  stripePaymentIntentId: string | null;
  appId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  accountType: string;
}
