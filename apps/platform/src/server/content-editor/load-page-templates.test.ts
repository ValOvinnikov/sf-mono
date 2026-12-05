import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { loadTemplatePageGroups } from '@platform/server/content-editor/load-template-pages';
import { loadTemplateSections } from '@platform/server/content-editor/load-template-sections';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_LANDING_TEMPLATE_TYPE,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_HOME_TEMPLATE_TYPE } from '@platform/testing/content-editor/template-list-fixtures';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { loadPageTemplates } from './load-page-templates';

vi.mock('@platform/server/content-editor/list-content-rows');
vi.mock('@platform/server/content-editor/load-template-pages', () => ({
  loadTemplatePageGroups: vi.fn(),
}));
vi.mock('@platform/server/content-editor/load-template-sections', () => ({
  loadTemplateSections: vi.fn(),
}));

const templatesFaker = createMockFaker(8996);

const MOCK_HOME_PAGE_TYPE = 'page_home';
const MOCK_TENANT = mockTenant();
const MOCK_UNUSED_ID = mockPageId();
const MOCK_USED_ID = mockPageId();
const MOCK_UNUSED_TITLE = templatesFaker.lorem.words(2);
const MOCK_USED_TITLE = templatesFaker.lorem.words(2);
const MOCK_USE_COUNT = 2;
const mockSections = (title: string) => ({
  hero: undefined,
  modules: [
    { id: mockPageId(), type: MOCK_CTA_MODULE_TYPE, title, isChanged: false },
  ],
});
const MOCK_UNUSED_SECTIONS = mockSections(MOCK_UNUSED_TITLE);
const MOCK_USED_SECTIONS = mockSections(MOCK_USED_TITLE);

describe(loadPageTemplates, () => {
  it('reads nothing for a type with no template', async () => {
    const templates = await loadPageTemplates(
      MOCK_TENANT,
      MOCK_CTA_MODULE_TYPE,
    );

    expect(templates).toBeUndefined();
    expect(listContentRows).not.toHaveBeenCalled();
  });

  it('gives nothing when the kind has no templates', async () => {
    vi.mocked(listContentRows).mockResolvedValueOnce([]);

    const templates = await loadPageTemplates(MOCK_TENANT, ADDED_PAGE_TYPE);

    expect(templates).toBeUndefined();
  });

  it.each([
    [ADDED_PAGE_TYPE, MOCK_LANDING_TEMPLATE_TYPE],
    [MOCK_HOME_PAGE_TYPE, MOCK_HOME_TEMPLATE_TYPE],
  ])('lists only the templates made for %s', async (pageType, templateType) => {
    vi.mocked(listContentRows).mockResolvedValueOnce([]);

    await loadPageTemplates(MOCK_TENANT, pageType);

    expect(listContentRows).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT.id, [
      templateType,
    ]);
  });

  it('pairs each template with its own sections, most used first', async () => {
    vi.mocked(listContentRows).mockResolvedValueOnce([
      mockContentListRow({
        id: MOCK_UNUSED_ID,
        type: MOCK_LANDING_TEMPLATE_TYPE,
        title: MOCK_UNUSED_TITLE,
      }),
      mockContentListRow({
        id: MOCK_USED_ID,
        type: MOCK_LANDING_TEMPLATE_TYPE,
        title: MOCK_USED_TITLE,
      }),
    ]);
    vi.mocked(loadTemplatePageGroups).mockResolvedValueOnce((id) =>
      id === MOCK_USED_ID
        ? Array.from({ length: MOCK_USE_COUNT }, () => [])
        : [],
    );
    vi.mocked(loadTemplateSections).mockImplementation(async (_tenant, id) =>
      id === MOCK_USED_ID ? MOCK_USED_SECTIONS : MOCK_UNUSED_SECTIONS,
    );

    const templates = await loadPageTemplates(MOCK_TENANT, ADDED_PAGE_TYPE);

    expect(templates).toEqual({
      type: MOCK_LANDING_TEMPLATE_TYPE,
      templates: [
        {
          id: MOCK_USED_ID,
          title: MOCK_USED_TITLE,
          useCount: MOCK_USE_COUNT,
          sections: MOCK_USED_SECTIONS,
        },
        {
          id: MOCK_UNUSED_ID,
          title: MOCK_UNUSED_TITLE,
          useCount: 0,
          sections: MOCK_UNUSED_SECTIONS,
        },
      ],
    });
  });
});
