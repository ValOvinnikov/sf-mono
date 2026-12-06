import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { loadTemplatePageGroups } from '@platform/server/content-editor/load-template-pages';
import { mockStoredContentDocument } from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_LANDING_TEMPLATE_TYPE,
  mockModuleMember,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_HOME_TEMPLATE_TYPE } from '@platform/testing/content-editor/template-list-fixtures';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import { HERO_FIELD, MODULES_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';

import { loadPageTemplates } from './load-page-templates';

vi.mock('@platform/server/content-editor/list-content-rows');
vi.mock('@platform/server/content-editor/load-module-section-uses', () => ({
  loadOwnIds: vi.fn(async (_tenantId: string, id: string) => new Set([id])),
}));
vi.mock('@platform/server/content-editor/load-template-pages', () => ({
  loadTemplatePageGroups: vi.fn(),
}));
vi.mock('@shinefold/db');

const templatesFaker = createMockFaker(8996);

const MOCK_HOME_PAGE_TYPE = 'page_home';
const MOCK_PAGE_ID = mockPageId();
const pageOf = (type: string) => ({ _id: MOCK_PAGE_ID, _type: type });
const MOCK_TENANT = mockTenant();
const MOCK_UNUSED_ID = mockPageId();
const MOCK_USED_ID = mockPageId();
const MOCK_UNUSED_TITLE = templatesFaker.lorem.words(2);
const MOCK_USED_TITLE = templatesFaker.lorem.words(2);
const MOCK_USE_COUNT = 2;
const MOCK_HERO_ID = mockPageId();
const MOCK_SECTION_ID = mockPageId();

describe(loadPageTemplates, () => {
  it('reads nothing for a type with no template', async () => {
    const templates = await loadPageTemplates(
      MOCK_TENANT,
      pageOf(MOCK_CTA_MODULE_TYPE),
    );

    expect(templates).toBeUndefined();
    expect(listContentRows).not.toHaveBeenCalled();
  });

  it('gives nothing when the kind has no templates', async () => {
    vi.mocked(listContentRows).mockResolvedValueOnce([]);

    const templates = await loadPageTemplates(
      MOCK_TENANT,
      pageOf(ADDED_PAGE_TYPE),
    );

    expect(templates).toBeUndefined();
  });

  it.each([
    [ADDED_PAGE_TYPE, MOCK_LANDING_TEMPLATE_TYPE],
    [MOCK_HOME_PAGE_TYPE, MOCK_HOME_TEMPLATE_TYPE],
  ])('lists only the templates made for %s', async (pageType, templateType) => {
    vi.mocked(listContentRows).mockResolvedValueOnce([]);

    await loadPageTemplates(MOCK_TENANT, pageOf(pageType));

    expect(listContentRows).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT.id, [
      templateType,
    ]);
  });

  it('pairs each template with its hero, sections and other pages, most used first', async () => {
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
        ? [
            [mockContentListRow({ id: MOCK_PAGE_ID, type: ADDED_PAGE_TYPE })],
            ...Array.from({ length: MOCK_USE_COUNT - 1 }, () => [
              mockContentListRow({ type: ADDED_PAGE_TYPE }),
            ]),
          ]
        : [],
    );
    vi.mocked(
      queries.contentDocuments.getContentDocuments,
    ).mockResolvedValueOnce([
      mockStoredContentDocument({
        document: {
          _id: MOCK_USED_ID,
          _type: MOCK_LANDING_TEMPLATE_TYPE,
          [HERO_FIELD]: mockReference(MOCK_HERO_ID),
          [MODULES_FIELD]: [
            mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_SECTION_ID),
          ],
        },
      }),
    ]);

    const templates = await loadPageTemplates(
      MOCK_TENANT,
      pageOf(ADDED_PAGE_TYPE),
    );

    expect(templates).toEqual({
      type: MOCK_LANDING_TEMPLATE_TYPE,
      templates: [
        {
          id: MOCK_USED_ID,
          title: MOCK_USED_TITLE,
          useCount: MOCK_USE_COUNT,
          otherPageCount: MOCK_USE_COUNT - 1,
          hasHero: true,
          sectionIds: [MOCK_HERO_ID, MOCK_SECTION_ID],
        },
        {
          id: MOCK_UNUSED_ID,
          title: MOCK_UNUSED_TITLE,
          useCount: 0,
          otherPageCount: 0,
          hasHero: false,
          sectionIds: [],
        },
      ],
    });
  });
});
