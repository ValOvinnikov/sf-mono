import { CONTENT_SOURCE } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';

export const MOCK_POSTGRES_CONTENT_SOURCE = {
  contentSource: CONTENT_SOURCE.POSTGRES,
} as const satisfies Partial<TTenant>;
