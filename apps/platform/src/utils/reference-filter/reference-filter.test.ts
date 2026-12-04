import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  LOCALE_ISO_CODES,
  MODULE_PACK,
  REFERENCE_FILTER,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { filterReferenceRows } from './reference-filter';

const referenceFaker = createMockFaker(8420);

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_GROUP_ID = referenceFaker.string.uuid();
const MOCK_OTHER_ID = referenceFaker.string.uuid();
const MOCK_THIRD_ID = referenceFaker.string.uuid();
const MOCK_SCOPE = {
  documentId: MOCK_CONTENT_DOCUMENT_ID,
  defaultLanguage: EN,
  entitledModulePacks: [MODULE_PACK.CORE],
};

const offeredIds = (...args: Parameters<typeof filterReferenceRows>) =>
  filterReferenceRows(...args).map(({ id }) => id);

describe(filterReferenceRows, () => {
  it('never offers the document being edited', () => {
    const rows = [
      mockContentListRow(),
      mockContentListRow({ id: MOCK_OTHER_ID }),
    ];

    expect(offeredIds(rows, undefined, MOCK_SCOPE)).toEqual([MOCK_OTHER_ID]);
  });

  it('offers only posts that have been published', () => {
    const rows = [
      mockContentListRow({ id: MOCK_OTHER_ID, hasPublished: true }),
      mockContentListRow({ id: MOCK_THIRD_ID, hasPublished: false }),
    ];

    expect(
      offeredIds(rows, REFERENCE_FILTER.PUBLISHED_POST, MOCK_SCOPE),
    ).toEqual([MOCK_OTHER_ID]);
  });

  it('offers only modules the plan allows', () => {
    const rows = [
      mockContentListRow({ id: MOCK_OTHER_ID, type: 'module_cta' }),
      mockContentListRow({ id: MOCK_THIRD_ID, type: 'module_pricing' }),
    ];

    expect(
      offeredIds(rows, REFERENCE_FILTER.ENTITLED_MODULE, MOCK_SCOPE),
    ).toEqual([MOCK_OTHER_ID]);
  });

  it.each([
    {
      rule: 'offers a translated page once, as its default-language document',
      filter: REFERENCE_FILTER.ONE_PAGE_PER_TRANSLATION_GROUP,
      rows: [
        mockContentListRow({
          id: MOCK_OTHER_ID,
          language: NL,
          translationGroupId: MOCK_GROUP_ID,
        }),
        mockContentListRow({
          id: MOCK_THIRD_ID,
          language: EN,
          translationGroupId: MOCK_GROUP_ID,
        }),
      ],
      offered: [MOCK_THIRD_ID],
    },
    {
      rule: 'offers a translated page with no default-language document once',
      filter: REFERENCE_FILTER.ONE_PAGE_PER_TRANSLATION_GROUP,
      rows: [
        mockContentListRow({
          id: MOCK_OTHER_ID,
          language: NL,
          translationGroupId: MOCK_GROUP_ID,
        }),
        mockContentListRow({
          id: MOCK_THIRD_ID,
          language: NL,
          translationGroupId: MOCK_GROUP_ID,
        }),
      ],
      offered: [MOCK_OTHER_ID],
    },
    {
      rule: 'offers other pages in the edited page’s language only',
      filter: REFERENCE_FILTER.OTHER_PAGE_IN_SAME_LANGUAGE,
      rows: [
        mockContentListRow({ language: NL }),
        mockContentListRow({ id: MOCK_OTHER_ID, language: NL }),
        mockContentListRow({ id: MOCK_THIRD_ID, language: EN }),
      ],
      offered: [MOCK_OTHER_ID],
    },
  ])('$rule', ({ filter, rows, offered }) => {
    expect(offeredIds(rows, filter, MOCK_SCOPE)).toEqual(offered);
  });
});
