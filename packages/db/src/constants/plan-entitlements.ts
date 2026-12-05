import {
  BYTES_PER_GB,
  BYTES_PER_MB,
  MODULE_PACK,
  TENANT_PLAN,
  type TGrantablePresetId,
  type TModulePack,
  type TTenantPlan,
} from '@shinefold/config/constants';

import { LOOK_FIELD, LOOK_FIELDS, type TLookField } from './look';

export type TPlanEntitlements = {
  lookFields: readonly TLookField[];
  modulePacks: readonly TModulePack[];
  unlockedPresets: readonly TGrantablePresetId[];
  hasPoweredByMark: boolean;
  hasCustomDomain: boolean;
  hasOwnOAuthApps: boolean;
  hasOwnAnalytics: boolean;
  seats: number;
  aiAssistsPerMonth: number;
  mediaStorageBytes: number;
  mediaUploadBytes: number;
};

const MEDIA_UPLOAD_BYTES = 10 * BYTES_PER_MB;

const BASE_LOOK_FIELDS: readonly TLookField[] = [
  LOOK_FIELD.PRESET,
  LOOK_FIELD.ACCENT_HUE,
  LOOK_FIELD.BRAND_NAME,
  LOOK_FIELD.LOGO_ASSET_URL,
  LOOK_FIELD.LOGO_DARK_ASSET_URL,
  LOOK_FIELD.FAVICON_ASSET_URL,
  LOOK_FIELD.COOKIE_SETTINGS_BUTTON,
];

export const PLAN_ENTITLEMENTS: Record<TTenantPlan, TPlanEntitlements> = {
  [TENANT_PLAN.FREE]: {
    lookFields: BASE_LOOK_FIELDS,
    modulePacks: [MODULE_PACK.CORE],
    unlockedPresets: [],
    hasPoweredByMark: true,
    hasCustomDomain: false,
    hasOwnOAuthApps: false,
    hasOwnAnalytics: false,
    seats: 1,
    aiAssistsPerMonth: 40,
    mediaStorageBytes: 500 * BYTES_PER_MB,
    mediaUploadBytes: MEDIA_UPLOAD_BYTES,
  },
  [TENANT_PLAN.STARTER]: {
    lookFields: BASE_LOOK_FIELDS,
    modulePacks: [MODULE_PACK.CORE, MODULE_PACK.STARTER],
    unlockedPresets: [],
    hasPoweredByMark: false,
    hasCustomDomain: true,
    hasOwnOAuthApps: false,
    hasOwnAnalytics: true,
    seats: 1,
    aiAssistsPerMonth: 200,
    mediaStorageBytes: 5 * BYTES_PER_GB,
    mediaUploadBytes: MEDIA_UPLOAD_BYTES,
  },
  [TENANT_PLAN.GROWTH]: {
    lookFields: LOOK_FIELDS,
    modulePacks: [MODULE_PACK.CORE, MODULE_PACK.STARTER, MODULE_PACK.GROWTH],
    unlockedPresets: [],
    hasPoweredByMark: false,
    hasCustomDomain: true,
    hasOwnOAuthApps: true,
    hasOwnAnalytics: true,
    seats: 3,
    aiAssistsPerMonth: 800,
    mediaStorageBytes: 20 * BYTES_PER_GB,
    mediaUploadBytes: MEDIA_UPLOAD_BYTES,
  },
};
