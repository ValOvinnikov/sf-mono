import type { TFieldScope } from '@shinefold/config/content-model';

import { mockContentModelContext } from './content-model-context';

export const mockFieldScope = (
  overrides: Partial<TFieldScope> = {},
): TFieldScope => ({
  document: {},
  parent: {},
  value: undefined,
  context: mockContentModelContext(),
  ...overrides,
});
