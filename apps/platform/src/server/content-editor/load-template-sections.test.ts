import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { mockStoredContentDocument } from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_FAQ_MODULE_TYPE,
  MOCK_HERO_MODULE_TYPE,
  MOCK_LANDING_TEMPLATE_TYPE,
  mockDocumentId,
  mockModuleMember,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { createMockFaker } from '@platform/testing/mock-faker';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import { loadTemplateSections } from './load-template-sections';

vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { getContentDocument: vi.fn() } },
}));

vi.mock('@platform/server/content-editor/list-content-rows', () => ({
  listContentRows: vi.fn(),
}));

const templateFaker = createMockFaker(8482);

const MOCK_TENANT = { id: MOCK_TENANT_ID, locale: LOCALE_ISO_CODES.EN };
const MOCK_TEMPLATE_ID = mockDocumentId();
const MOCK_HERO_ID = mockDocumentId();
const MOCK_FAQ_ID = mockDocumentId();
const MOCK_TEMPLATE_TITLE = templateFaker.lorem.words(2);
const MOCK_FAQ_TITLE = templateFaker.lorem.words(2);

describe(loadTemplateSections, () => {
  it('reads nothing for a template that is gone', async () => {
    vi.mocked(
      queries.contentDocuments.getContentDocument,
    ).mockResolvedValueOnce(undefined);

    expect(
      await loadTemplateSections(MOCK_TENANT, MOCK_TEMPLATE_ID),
    ).toBeUndefined();
  });

  it('gives the title, hero and sections, marking those with a draft', async () => {
    vi.mocked(
      queries.contentDocuments.getContentDocument,
    ).mockResolvedValueOnce(
      mockStoredContentDocument({
        document: {
          _id: MOCK_TEMPLATE_ID,
          _type: MOCK_LANDING_TEMPLATE_TYPE,
          hero: mockReference(MOCK_HERO_ID),
          modules: [mockModuleMember(MOCK_FAQ_MODULE_TYPE, MOCK_FAQ_ID)],
        },
      }),
    );
    vi.mocked(listContentRows).mockResolvedValueOnce([
      mockContentListRow({
        id: MOCK_TEMPLATE_ID,
        type: MOCK_LANDING_TEMPLATE_TYPE,
        title: MOCK_TEMPLATE_TITLE,
      }),
      mockContentListRow({
        id: MOCK_HERO_ID,
        type: MOCK_HERO_MODULE_TYPE,
        title: undefined,
        hasDraft: false,
      }),
      mockContentListRow({
        id: MOCK_FAQ_ID,
        type: MOCK_FAQ_MODULE_TYPE,
        title: MOCK_FAQ_TITLE,
        hasDraft: true,
      }),
    ]);

    expect(await loadTemplateSections(MOCK_TENANT, MOCK_TEMPLATE_ID)).toEqual({
      title: MOCK_TEMPLATE_TITLE,
      hero: {
        id: MOCK_HERO_ID,
        type: MOCK_HERO_MODULE_TYPE,
        title: undefined,
        isChanged: false,
      },
      modules: [
        {
          id: MOCK_FAQ_ID,
          type: MOCK_FAQ_MODULE_TYPE,
          title: MOCK_FAQ_TITLE,
          isChanged: true,
        },
      ],
    });
  });
});
