import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_LIST_VALUE } from '@platform/constants/content-type-values';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TITLE,
  MOCK_BEFORE_SCHEDULED_AT,
  MOCK_SCHEDULED_AT,
  MOCK_TOPIC_ID,
  MOCK_TOPIC_TITLE,
  mockLocalizedString,
} from '@platform/testing/content-editor/fixtures';
import {
  mockContentDocumentHref,
  mockContentListRow,
} from '@platform/testing/content-editor/list-fixtures';
import { AI_ASSIST_FIELD, LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { toContentListRows } from './content-list-row';

const MOCK_LANGUAGES = {
  defaultLanguage: LOCALE_ISO_CODES.EN,
  languages: [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL, LOCALE_ISO_CODES.FR],
};
const MOCK_GROUP_ID = 'group-1';
const MOCK_OLDER = new Date('2026-11-01T09:00:00.000Z');
const MOCK_NEWER = new Date('2026-11-20T09:00:00.000Z');
const MOCK_OLDER_ID = 'older';
const MOCK_NEWER_ID = 'newer';
const MOCK_DUTCH_TITLE = createMockFaker(8513).lorem.words(2);

const mockTitles = (titles: readonly string[]) =>
  titles.map((value, index) => ({
    ...mockLocalizedString(value)[0],
    language: MOCK_LANGUAGES.languages[index],
  }));

const toRows = (rows: ReturnType<typeof mockContentListRow>[]) =>
  toContentListRows(rows, MOCK_LANGUAGES, mockContentDocumentHref);

describe(toContentListRows, () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('lists each document with its title, status and editor link', () => {
    const [row] = toRows([
      mockContentListRow({ hasDraft: true, hasPublished: true }),
    ]);

    expect(row).toMatchObject({
      id: MOCK_CONTENT_DOCUMENT_ID,
      title: MOCK_LINK_TITLE,
      status: CONTENT_DOCUMENT_STATUS.CHANGED,
      href: mockContentDocumentHref(),
    });
  });

  it('reads a translated title in the default language', () => {
    const [row] = toRows([
      mockContentListRow({ title: mockLocalizedString(MOCK_LINK_TITLE) }),
    ]);

    expect(row?.title).toBe(MOCK_LINK_TITLE);
  });

  it('reads a post dated ahead as scheduled, with its topic’s title', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: MOCK_BEFORE_SCHEDULED_AT });

    const [row] = toContentListRows(
      [
        mockContentListRow({
          hasDraft: false,
          hasPublished: true,
          values: {
            [CONTENT_LIST_VALUE.PUBLISHED_AT]: MOCK_SCHEDULED_AT.toISOString(),
            [CONTENT_LIST_VALUE.TOPIC_ID]: MOCK_TOPIC_ID,
          },
        }),
      ],
      MOCK_LANGUAGES,
      mockContentDocumentHref,
      { [MOCK_TOPIC_ID]: MOCK_TOPIC_TITLE },
    );

    expect(row).toMatchObject({
      status: CONTENT_DOCUMENT_STATUS.SCHEDULED,
      publishedAt: MOCK_SCHEDULED_AT,
      topicTitle: MOCK_TOPIC_TITLE,
    });
  });

  it.each([
    {
      case: 'holds a marked AI suggestion',
      marks: [AI_ASSIST_FIELD.TOPIC],
      expected: true,
    },
    { case: 'holds none', marks: [], expected: undefined },
  ])('reads a post that $case as to review or not', ({ marks, expected }) => {
    const [row] = toRows([
      mockContentListRow({
        values: { [CONTENT_LIST_VALUE.AI_SUGGESTED_FIELDS]: marks },
      }),
    ]);

    expect(row?.isToReview).toBe(expected);
  });

  it('leaves a blank title for the untitled wording', () => {
    const [row] = toRows([mockContentListRow({ title: ' ' })]);

    expect(row?.title).toBeUndefined();
  });

  it('puts the most recently updated document first', () => {
    const rows = toRows([
      mockContentListRow({ id: MOCK_OLDER_ID, updatedAt: MOCK_OLDER }),
      mockContentListRow({ id: MOCK_NEWER_ID, updatedAt: MOCK_NEWER }),
    ]);

    expect(rows.map(({ id }) => id)).toEqual([MOCK_NEWER_ID, MOCK_OLDER_ID]);
  });

  it('gives a shared document every offered language and those it is missing', () => {
    const [row] = toRows([
      mockContentListRow({ missingLanguages: [LOCALE_ISO_CODES.NL] }),
    ]);

    expect(row?.languages).toEqual(MOCK_LANGUAGES.languages);
    expect(row?.missingLanguages).toEqual([LOCALE_ISO_CODES.NL]);
    expect(row?.language).toBeUndefined();
  });

  it.each([
    { titles: [MOCK_LINK_TITLE, MOCK_DUTCH_TITLE], expected: MOCK_DUTCH_TITLE },
    { titles: [MOCK_LINK_TITLE], expected: MOCK_LINK_TITLE },
  ])(
    'titles a shared document in the shown language, else the default one',
    ({ titles, expected }) => {
      const [row] = toContentListRows(
        [mockContentListRow({ title: mockTitles(titles) })],
        { ...MOCK_LANGUAGES, shownLanguage: LOCALE_ISO_CODES.NL },
        mockContentDocumentHref,
      );

      expect(row?.title).toBe(expected);
    },
  );

  it('gives a per-language document its own language and its translations', () => {
    const [row] = toRows([
      mockContentListRow({
        id: MOCK_OLDER_ID,
        language: LOCALE_ISO_CODES.NL,
        translationGroupId: MOCK_GROUP_ID,
      }),
      mockContentListRow({
        id: MOCK_NEWER_ID,
        language: LOCALE_ISO_CODES.EN,
        translationGroupId: MOCK_GROUP_ID,
        updatedAt: MOCK_NEWER,
      }),
    ]);

    expect(row?.languages).toEqual([LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL]);
    expect(row?.language).toBe(LOCALE_ISO_CODES.EN);
  });
});
