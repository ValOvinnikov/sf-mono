import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import type {
  TSharedChange,
  TSharedChangePage,
} from '@platform/server/content/publish-set/publish-set-types';
import { MOCK_CTA_MODULE_TYPE } from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  MOCK_SECTION_ID,
  MOCK_SECTION_TITLE,
} from '@platform/testing/content-editor/publish-set-fixtures';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

const sharedChangeFaker = createMockFaker(84830);

export const mockSharedChangePage = (
  overrides: Partial<TSharedChangePage> = {},
): TSharedChangePage => ({
  id: mockPageId(),
  type: ADDED_PAGE_TYPE,
  title: sharedChangeFaker.lorem.words(2),
  ...overrides,
});

export const mockSharedChange = (
  overrides: Partial<TSharedChange> = {},
): TSharedChange => ({
  id: MOCK_SECTION_ID,
  type: MOCK_CTA_MODULE_TYPE,
  title: MOCK_SECTION_TITLE,
  pages: [mockSharedChangePage()],
  ...overrides,
});
