import type { TContentDocument } from '@shinefold/config/types';

export const MOCK_DOCUMENT_ID = 'starter.blog.hero';

export const mockPublishedCopy = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: MOCK_DOCUMENT_ID,
  _type: 'module_heroStatement',
  ...overrides,
});
