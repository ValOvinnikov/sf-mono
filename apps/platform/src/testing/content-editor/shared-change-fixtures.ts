import type { TSharedChange } from '@platform/server/content/publish-set/publish-set-types';
import { MOCK_CTA_MODULE_TYPE } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  MOCK_SECTION_ID,
  MOCK_SECTION_TITLE,
} from '@platform/testing/content-editor/publish-set-fixtures';
import { mockSharedChangePage } from '@platform/testing/content-editor/shared-change-page-fixtures';

export const mockSharedChange = (
  overrides: Partial<TSharedChange> = {},
): TSharedChange => ({
  id: MOCK_SECTION_ID,
  type: MOCK_CTA_MODULE_TYPE,
  title: MOCK_SECTION_TITLE,
  pages: [mockSharedChangePage()],
  ...overrides,
});
