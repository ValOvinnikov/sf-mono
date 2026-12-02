import { CONTENT_SOURCE } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';

export const MOCK_SANITY_CONTENT_STORE = {
  contentSource: CONTENT_SOURCE.SANITY,
  contentVersion: 0,
} as const satisfies Partial<TTenant>;

export const MOCK_POSTGRES_CONTENT_STORE = {
  contentSource: CONTENT_SOURCE.POSTGRES,
  contentVersion: 0,
} as const satisfies Partial<TTenant>;
