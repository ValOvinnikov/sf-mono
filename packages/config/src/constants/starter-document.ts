import { isOneOf } from '@shinefold/utils/primitives';

import type { TValueOf } from '@shinefold/config/utils';

export const STARTER_DOCUMENT_ID_PREFIX = 'starter.';

export const STARTER_PLACEHOLDER_IMAGE = {
  LOGO: 'LOGO',
  ILLUSTRATION: 'ILLUSTRATION',
} as const;

export type TStarterPlaceholderImage = TValueOf<
  typeof STARTER_PLACEHOLDER_IMAGE
>;

export const QA_DOCUMENT_ID_PREFIX = 'qa.';

// Dev tenants' dataset; a production tenant's dataset has another name, so the QA seed refuses every other dataset.
export const QA_SEED_DATASET = 'development';

export const QA_FIXTURE = {
  GROWTH_EN: 'GROWTH_EN',
  GROWTH_NL: 'GROWTH_NL',
  FREE: 'FREE',
  DOCS: 'DOCS',
  SCRATCH: 'SCRATCH',
} as const;

export type TQaFixture = TValueOf<typeof QA_FIXTURE>;

export const isQaFixture = (value: string): value is TQaFixture =>
  isOneOf(Object.values(QA_FIXTURE), value);
