import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_LANDING_TEMPLATE_TYPE,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockPageId,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import { queries } from '@shinefold/db';

import { loadTemplateModulePages } from './load-template-module-pages';

vi.mock('@shinefold/db');

const MOCK_TENANT = mockTenant();
const MOCK_TEMPLATE_ID = mockPageId();
const MOCK_SHARED_ID = mockPageId();
const MOCK_ONE_PAGE_ID = mockPageId();

const mockSection = (id: string) => ({
  id,
  type: MOCK_CTA_MODULE_TYPE,
  title: undefined,
  isChanged: false,
});

const templatePagesOf = (count: number) =>
  Array.from({ length: count }, () => ({
    ...mockPageListRow(),
    templateId: MOCK_TEMPLATE_ID,
  }));

const MOCK_SHARED_PAGES = templatePagesOf(2);

describe(loadTemplateModulePages, () => {
  it('reads nothing for templates with no sections', async () => {
    const loaded = await loadTemplateModulePages(MOCK_TENANT, [
      { sections: undefined },
    ]);

    expect(loaded).toEqual({ moduleUses: {}, modulePages: {} });
    expect(
      queries.contentDocuments.listContentDocumentUses,
    ).not.toHaveBeenCalled();
  });

  it('names the pages of a section more than one page shows', async () => {
    vi.mocked(
      queries.contentDocuments.listContentDocumentUses,
    ).mockResolvedValueOnce({
      [MOCK_SHARED_ID]: {
        referrers: [mockPageListRow({ type: MOCK_LANDING_TEMPLATE_TYPE })],
        templatePages: MOCK_SHARED_PAGES,
      },
      [MOCK_ONE_PAGE_ID]: { referrers: [], templatePages: templatePagesOf(1) },
    });

    const loaded = await loadTemplateModulePages(MOCK_TENANT, [
      {
        sections: {
          hero: mockSection(MOCK_ONE_PAGE_ID),
          modules: [mockSection(MOCK_SHARED_ID)],
        },
      },
    ]);

    expect(loaded).toEqual({
      moduleUses: { [MOCK_SHARED_ID]: MOCK_SHARED_PAGES.length },
      modulePages: {
        [MOCK_SHARED_ID]: MOCK_SHARED_PAGES.map(({ id, type, title }) => ({
          id,
          type,
          title,
        })),
      },
    });
  });
});
