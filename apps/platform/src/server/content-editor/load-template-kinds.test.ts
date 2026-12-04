import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  mockPageId,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';

import { loadTemplateKinds } from './load-template-kinds';

vi.mock('@platform/server/content-editor/list-content-rows');
vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { listContentDocumentUses: vi.fn() } },
}));

const kindsFaker = createMockFaker(8487);

const MOCK_TENANT = { id: MOCK_TENANT_ID, locale: LOCALE_ISO_CODES.EN };
const MOCK_POST_TEMPLATE_TYPE = 'template_post';
const MOCK_HOME_TEMPLATE_TYPE = 'template_home';
const MOCK_HOME_TEMPLATE = mockContentListRow({
  id: mockPageId(),
  type: MOCK_HOME_TEMPLATE_TYPE,
});
const MOCK_RARE_POST_TEMPLATE = mockContentListRow({
  id: mockPageId(),
  type: MOCK_POST_TEMPLATE_TYPE,
});
const MOCK_MAIN_POST_TEMPLATE = mockContentListRow({
  id: mockPageId(),
  type: MOCK_POST_TEMPLATE_TYPE,
});
const MOCK_TRANSLATION_GROUP_ID = mockPageId();
const MOCK_ENGLISH_POST = mockPageListRow({
  translationGroupId: MOCK_TRANSLATION_GROUP_ID,
  title: kindsFaker.lorem.words(2),
});
const MOCK_DUTCH_POST = mockPageListRow({
  translationGroupId: MOCK_TRANSLATION_GROUP_ID,
  language: LOCALE_ISO_CODES.NL,
});
const MOCK_OTHER_POST = mockPageListRow({ title: kindsFaker.lorem.words(2) });

const pageOf = ({ id, type, title }: ReturnType<typeof mockPageListRow>) => ({
  id,
  type,
  title,
});

beforeEach(() => {
  vi.mocked(listContentRows).mockResolvedValueOnce([
    MOCK_RARE_POST_TEMPLATE,
    MOCK_HOME_TEMPLATE,
    MOCK_MAIN_POST_TEMPLATE,
  ]);
  vi.mocked(
    queries.contentDocuments.listContentDocumentUses,
  ).mockResolvedValueOnce({
    [MOCK_RARE_POST_TEMPLATE.id]: {
      referrers: [MOCK_DUTCH_POST, MOCK_ENGLISH_POST],
      templatePages: [],
    },
    [MOCK_MAIN_POST_TEMPLATE.id]: {
      referrers: [MOCK_ENGLISH_POST, MOCK_OTHER_POST],
      templatePages: [],
    },
  });
});

describe(loadTemplateKinds, () => {
  it('orders kinds by tab and templates by use, a translated page once', async () => {
    const { kinds } = await loadTemplateKinds(MOCK_TENANT);

    expect(kinds).toEqual([
      {
        type: MOCK_HOME_TEMPLATE_TYPE,
        templates: [
          {
            id: MOCK_HOME_TEMPLATE.id,
            title: MOCK_HOME_TEMPLATE.title,
            useCount: 0,
          },
        ],
      },
      {
        type: MOCK_POST_TEMPLATE_TYPE,
        templates: [
          {
            id: MOCK_MAIN_POST_TEMPLATE.id,
            title: MOCK_MAIN_POST_TEMPLATE.title,
            useCount: 2,
          },
          {
            id: MOCK_RARE_POST_TEMPLATE.id,
            title: MOCK_RARE_POST_TEMPLATE.title,
            useCount: 1,
          },
        ],
      },
    ]);
  });

  it('gives a template’s pages in the site’s language', async () => {
    const { pagesOf } = await loadTemplateKinds(MOCK_TENANT);

    expect(pagesOf(MOCK_RARE_POST_TEMPLATE.id)).toEqual([
      pageOf(MOCK_ENGLISH_POST),
    ]);
  });
});
