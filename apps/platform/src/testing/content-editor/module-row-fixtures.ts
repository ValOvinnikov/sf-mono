import type { TModuleUses } from '@platform/server/content-editor/module-uses';
import { mockContentListEntry } from '@platform/testing/content-editor/list-fixtures';
import { MOCK_CTA_MODULE_TYPE } from '@platform/testing/content-editor/page-editor-fixtures';
import { mockSharedChangePage } from '@platform/testing/content-editor/shared-change-page-fixtures';
import type { TModuleListRow } from '@platform/utils/module-list-page/module-list-page';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

const moduleRowFaker = createMockFaker(84851);

export const mockModuleUses = (
  overrides: Partial<TModuleUses> = {},
): TModuleUses => ({ pages: [], templates: [], ...overrides });

export const mockUsePages = (count: number) =>
  Array.from({ length: count }, () => mockSharedChangePage());

export const mockModuleListRow = (
  overrides: Partial<TModuleListRow> = {},
): TModuleListRow => ({
  ...mockContentListEntry({
    id: moduleRowFaker.string.uuid(),
    type: MOCK_CTA_MODULE_TYPE,
    title: moduleRowFaker.lorem.words(2),
  }),
  uses: mockModuleUses(),
  lock: undefined,
  ...overrides,
});
