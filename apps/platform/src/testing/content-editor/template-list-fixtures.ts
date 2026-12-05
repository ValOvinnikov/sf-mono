import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { TEMPLATE_KIND_FILTER_ALL } from '@platform/constants/template-list';
import {
  mockContentDocumentHref,
  mockContentListEntry,
  mockContentListTarget,
} from '@platform/testing/content-editor/list-fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';
import type {
  TTemplateListPage,
  TTemplateListRow,
} from '@platform/utils/template-list-page/template-list-page';
import type { TTemplateListQuery } from '@platform/utils/template-list-query/template-list-query';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

const templateListFaker = createMockFaker(89930);

export const MOCK_TEMPLATE_LIST_PATH = adminRoutes.dashboardContent(
  CONTENT_SECTION.TEMPLATES,
);
export const MOCK_HOME_TEMPLATE_TYPE = 'template_home';

export const mockTemplateListTarget = () =>
  mockContentListTarget({
    section: CONTENT_SECTION.TEMPLATES,
    listPath: MOCK_TEMPLATE_LIST_PATH,
  });

export const mockTemplateListQuery = (
  overrides: Partial<TTemplateListQuery> = {},
): TTemplateListQuery => ({
  kind: TEMPLATE_KIND_FILTER_ALL,
  search: '',
  ...overrides,
});

export const mockTemplateListRow = (
  overrides: Partial<TTemplateListRow> = {},
): TTemplateListRow => {
  const id = overrides.id ?? templateListFaker.string.uuid();

  return {
    ...mockContentListEntry({
      id,
      type: PAGE_TEMPLATE_TYPE,
      title: templateListFaker.lorem.words(2),
      href: mockContentDocumentHref(id),
    }),
    useCount: 0,
    isOnlyOfKind: false,
    ...overrides,
  };
};

export const mockTemplateListPage = (
  rows: TTemplateListRow[],
): TTemplateListPage => ({
  rows,
  sectionTotal: rows.length,
  copySources: rows.map(({ id, type, title }) => ({
    id,
    type,
    title: title ?? '',
  })),
});
