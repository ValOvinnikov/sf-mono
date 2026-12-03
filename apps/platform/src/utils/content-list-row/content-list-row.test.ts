import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_LIST_VALUE } from '@platform/constants/content-type-values';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TITLE,
  MOCK_SCHEDULED_AT,
  mockContentListRow,
  mockLocalizedString,
} from '@platform/testing/content-editor/fixtures';
import { mockContentDocumentHref } from '@platform/testing/content-editor/list-fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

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
const MOCK_TOPIC_ID = 'topic-1';

const toRows = (rows: ReturnType<typeof mockContentListRow>[]) =>
  toContentListRows(rows, MOCK_LANGUAGES, mockContentDocumentHref);

describe(toContentListRows, () => {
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

  it('reads a post’s publish date and its topic’s title', () => {
    const [row] = toContentListRows(
      [
        mockContentListRow({
          hasPublished: true,
          values: {
            [CONTENT_LIST_VALUE.PUBLISHED_AT]: MOCK_SCHEDULED_AT.toISOString(),
            [CONTENT_LIST_VALUE.TOPIC_ID]: MOCK_TOPIC_ID,
          },
        }),
      ],
      MOCK_LANGUAGES,
      mockContentDocumentHref,
      { [MOCK_TOPIC_ID]: MOCK_LINK_TITLE },
    );

    expect(row).toMatchObject({
      publishedAt: MOCK_SCHEDULED_AT,
      topicTitle: MOCK_LINK_TITLE,
    });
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

  it('gives a shared document the live languages it is not missing', () => {
    const [row] = toRows([
      mockContentListRow({ missingLanguages: [LOCALE_ISO_CODES.NL] }),
    ]);

    expect(row?.languages).toEqual([LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.FR]);
  });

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
  });
});
