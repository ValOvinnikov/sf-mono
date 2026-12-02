import {
  CAPABILITY,
  TENANT_PLAN,
  type TCapability,
  type TTenantPlan,
} from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';

export const TENANT_STATUS = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  ARCHIVED: 'ARCHIVED',
  TRIAL: 'TRIAL',
  PAST_DUE: 'PAST_DUE',
} as const;

export type TTenantStatus = TValueOf<typeof TENANT_STATUS>;

export const WRITABLE_TENANT_STATUSES = [
  TENANT_STATUS.ACTIVE,
  TENANT_STATUS.TRIAL,
  TENANT_STATUS.PAST_DUE,
] as const satisfies readonly TTenantStatus[];

export type TSuspensionStatus =
  typeof TENANT_STATUS.ACTIVE | typeof TENANT_STATUS.SUSPENDED;

export const TENANT_DETAILS_UPDATE_OUTCOME = {
  UPDATED: 'UPDATED',
  DOMAIN_TAKEN: 'DOMAIN_TAKEN',
  DOMAIN_LOCKED: 'DOMAIN_LOCKED',
  DOMAIN_INVALID: 'DOMAIN_INVALID',
  PROVISIONING_STARTED: 'PROVISIONING_STARTED',
  OWNER_ALREADY_JOINED: 'OWNER_ALREADY_JOINED',
  OWNER_EMAIL_TAKEN: 'OWNER_EMAIL_TAKEN',
  OWNS_FREE_TENANT: 'OWNS_FREE_TENANT',
} as const;

// The ceiling a tenant's own `settings_features` toggles can never exceed.
export const PLAN_REGISTRY: Record<TTenantPlan, TCapability[]> = {
  [TENANT_PLAN.FREE]: [CAPABILITY.CONSENT_BANNER],
  [TENANT_PLAN.STARTER]: [CAPABILITY.CONSENT_BANNER, CAPABILITY.CONTACT_FORM],
  [TENANT_PLAN.GROWTH]: [
    CAPABILITY.READER_ACCOUNTS,
    CAPABILITY.COMMENTS,
    CAPABILITY.RATINGS,
    CAPABILITY.BOOKMARKS,
    CAPABILITY.NEWSLETTER,
    CAPABILITY.ANALYTICS,
    CAPABILITY.CONSENT_BANNER,
    CAPABILITY.CONTACT_FORM,
  ],
};

// Includes the default locale.
export const PLAN_LOCALE_LIMIT: Record<TTenantPlan, number> = {
  [TENANT_PLAN.FREE]: 1,
  [TENANT_PLAN.STARTER]: 1,
  [TENANT_PLAN.GROWTH]: 3,
};

export const PLAN_MONTHLY_SENDS_PER_SUBSCRIBER: Record<TTenantPlan, number> = {
  [TENANT_PLAN.FREE]: 0,
  [TENANT_PLAN.STARTER]: 0,
  [TENANT_PLAN.GROWTH]: 6,
};

export const SUBSCRIBER_BAND_CEILINGS = [
  1_000, 2_500, 5_000, 10_000, 25_000,
] as const;
