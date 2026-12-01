import {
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
  takeawaysPerMonth: number;
  mediaStorageBytes: number;
  mediaUploadBytes: number;
};

const MB = 1024 * 1024;
const GB = 1024 * MB;
const MEDIA_UPLOAD_BYTES = 10 * MB;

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
    takeawaysPerMonth: 5,
    mediaStorageBytes: 500 * MB,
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
    takeawaysPerMonth: 20,
    mediaStorageBytes: 5 * GB,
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
    takeawaysPerMonth: 100,
    mediaStorageBytes: 20 * GB,
    mediaUploadBytes: MEDIA_UPLOAD_BYTES,
  },
};
