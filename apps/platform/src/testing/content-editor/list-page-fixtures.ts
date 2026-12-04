import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import { mockContentListEntry } from '@platform/testing/content-editor/list-fixtures';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';

export const mockContentListPage = (
  overrides: Partial<TContentListPage> = {},
): TContentListPage => ({
  rows: [mockContentListEntry()],
  status: CONTENT_LIST_STATUS.ALL,
  counts: {
    ALL: 1,
    PUBLISHED: 0,
    DRAFT: 1,
    CHANGED: 0,
    SCHEDULED: 0,
    UNTRANSLATED: 0,
  },
  total: 1,
  sectionTotal: 1,
  page: 1,
  totalPages: 1,
  translationLanguage: undefined,
  isMultilingual: true,
  ...overrides,
});
