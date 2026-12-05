import {
  mockPageId,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';

import { loadTemplatePages } from './load-template-pages';

vi.mock('@shinefold/db');

const pagesFaker = createMockFaker(8487);

const MOCK_TENANT = { id: MOCK_TENANT_ID, locale: LOCALE_ISO_CODES.EN };
const MOCK_TEMPLATE_ID = mockPageId();
const MOCK_TRANSLATION_GROUP_ID = mockPageId();
const MOCK_ENGLISH_POST = mockPageListRow({
  translationGroupId: MOCK_TRANSLATION_GROUP_ID,
  title: pagesFaker.lorem.words(2),
});
const MOCK_DUTCH_POST = mockPageListRow({
  translationGroupId: MOCK_TRANSLATION_GROUP_ID,
  language: LOCALE_ISO_CODES.NL,
});
const MOCK_OTHER_POST = mockPageListRow({ title: pagesFaker.lorem.words(2) });

const pageOf = ({ id, type, title }: ReturnType<typeof mockPageListRow>) => ({
  id,
  type,
  title,
});

describe(loadTemplatePages, () => {
  it('gives each page using the template once, in the site’s language', async () => {
    vi.mocked(
      queries.contentDocuments.listContentDocumentUses,
    ).mockResolvedValueOnce({
      [MOCK_TEMPLATE_ID]: {
        referrers: [MOCK_DUTCH_POST, MOCK_ENGLISH_POST, MOCK_OTHER_POST],
        templatePages: [],
      },
    });

    expect(await loadTemplatePages(MOCK_TENANT, MOCK_TEMPLATE_ID)).toEqual([
      pageOf(MOCK_ENGLISH_POST),
      pageOf(MOCK_OTHER_POST),
    ]);
  });

  it('gives no page for a template nothing uses', async () => {
    vi.mocked(
      queries.contentDocuments.listContentDocumentUses,
    ).mockResolvedValueOnce({});

    expect(await loadTemplatePages(MOCK_TENANT, MOCK_TEMPLATE_ID)).toEqual([]);
  });
});
