import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockContentListRow,
} from '@platform/testing/content-editor/fixtures';
import { createMockFaker } from '@platform/testing/mock-faker';
import {
  LOCALE_ISO_CODES,
  MODULE_PACK,
  REFERENCE_FILTER,
} from '@shinefold/config/constants';

import { filterReferenceRows } from './reference-filter';

const referenceFaker = createMockFaker(8420);

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_GROUP_ID = referenceFaker.string.uuid();
const MOCK_OTHER_ID = referenceFaker.string.uuid();
const MOCK_THIRD_ID = referenceFaker.string.uuid();
const SCOPE = {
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

    expect(offeredIds(rows, undefined, SCOPE)).toEqual([MOCK_OTHER_ID]);
  });

  it('offers only posts that have been published', () => {
    const rows = [
      mockContentListRow({ id: MOCK_OTHER_ID, hasPublished: true }),
      mockContentListRow({ id: MOCK_THIRD_ID, hasPublished: false }),
    ];

    expect(offeredIds(rows, REFERENCE_FILTER.PUBLISHED_POST, SCOPE)).toEqual([
      MOCK_OTHER_ID,
    ]);
  });

  it('offers only modules the plan allows', () => {
    const rows = [
      mockContentListRow({ id: MOCK_OTHER_ID, type: 'module_cta' }),
      mockContentListRow({ id: MOCK_THIRD_ID, type: 'module_pricing' }),
    ];

    expect(offeredIds(rows, REFERENCE_FILTER.ENTITLED_MODULE, SCOPE)).toEqual([
      MOCK_OTHER_ID,
    ]);
  });

  it('offers a translated page once, as its default-language document', () => {
    const rows = [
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
    ];

    expect(
      offeredIds(rows, REFERENCE_FILTER.ONE_PAGE_PER_TRANSLATION_GROUP, SCOPE),
    ).toEqual([MOCK_THIRD_ID]);
  });

  it('offers a translated page with no default-language document once', () => {
    const rows = [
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
    ];

    expect(
      offeredIds(rows, REFERENCE_FILTER.ONE_PAGE_PER_TRANSLATION_GROUP, SCOPE),
    ).toEqual([MOCK_OTHER_ID]);
  });

  it('offers other pages in the edited page’s language only', () => {
    const rows = [
      mockContentListRow({ language: NL }),
      mockContentListRow({ id: MOCK_OTHER_ID, language: NL }),
      mockContentListRow({ id: MOCK_THIRD_ID, language: EN }),
    ];

    expect(
      offeredIds(rows, REFERENCE_FILTER.OTHER_PAGE_IN_SAME_LANGUAGE, SCOPE),
    ).toEqual([MOCK_OTHER_ID]);
  });
});
