import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

const sharedChangePageFaker = createMockFaker(84830);

export const mockSharedChangePage = (
  overrides: Partial<TSharedChangePage> = {},
): TSharedChangePage => ({
  id: mockPageId(),
  type: ADDED_PAGE_TYPE,
  title: sharedChangePageFaker.lorem.words(2),
  ...overrides,
});
