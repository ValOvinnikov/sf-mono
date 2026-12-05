import {
  LOCALE_ISO_CODES,
  PORTABLE_TEXT_BLOCK_TYPE,
  POST_PAGE_TYPE,
} from '@shinefold/config/constants';
import { WRITING_CHECK_WORDS_PER_ASSIST } from '@web/constants/writing-check';
import {
  mockWordsText,
  mockWritingCheckRequest,
  mockWritingParagraph,
} from '@web/testing/server/writing-check/fixtures';

import {
  countWritingCheckAssists,
  readWritingParagraphs,
} from './read-writing-paragraphs';

const { getContentDocumentMock } = vi.hoisted(() => ({
  getContentDocumentMock: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { getContentDocument: getContentDocumentMock } },
}));

const MOCK_REQUEST = mockWritingCheckRequest();
const MOCK_PARAGRAPH = mockWritingParagraph();

const textBlock = (key: string, text: string) => ({
  _type: 'block',
  _key: key,
  children: [{ _type: 'span', _key: `${key}-span`, text }],
});

const mockPost = (content: unknown[]) => ({
  document: {
    _id: MOCK_REQUEST.postId,
    _type: POST_PAGE_TYPE,
    language: LOCALE_ISO_CODES.NL,
    content,
  },
});

describe(readWritingParagraphs, () => {
  it("sends each text paragraph with its key and the post's language", async () => {
    getContentDocumentMock.mockResolvedValue(
      mockPost([textBlock(MOCK_PARAGRAPH.key, MOCK_PARAGRAPH.text)]),
    );

    await expect(readWritingParagraphs(MOCK_REQUEST)).resolves.toEqual({
      postLanguage: LOCALE_ISO_CODES.NL,
      paragraphs: [MOCK_PARAGRAPH],
    });
  });

  it('leaves out code, tables, images, embedded blocks and empty paragraphs', async () => {
    getContentDocumentMock.mockResolvedValue(
      mockPost([
        textBlock(MOCK_PARAGRAPH.key, MOCK_PARAGRAPH.text),
        ...[
          PORTABLE_TEXT_BLOCK_TYPE.CODE,
          PORTABLE_TEXT_BLOCK_TYPE.TABLE,
          PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE,
          PORTABLE_TEXT_BLOCK_TYPE.ASIDE,
        ].map((type) => ({
          _type: type,
          _key: type,
          code: MOCK_PARAGRAPH.text,
        })),
        textBlock('blank', ' '),
      ]),
    );

    const source = await readWritingParagraphs(MOCK_REQUEST);

    expect(source?.paragraphs).toEqual([MOCK_PARAGRAPH]);
  });

  it('reads nothing for a document that is not a post', async () => {
    getContentDocumentMock.mockResolvedValue({
      document: { _id: MOCK_REQUEST.postId, _type: 'page_landing' },
    });

    await expect(readWritingParagraphs(MOCK_REQUEST)).resolves.toBeUndefined();
  });
});

describe(countWritingCheckAssists, () => {
  it('takes one assist per 1,500 words, rounded up', () => {
    const paragraphs = [
      mockWritingParagraph({
        text: mockWordsText(WRITING_CHECK_WORDS_PER_ASSIST),
      }),
      mockWritingParagraph({ text: mockWordsText(1) }),
    ];

    expect(countWritingCheckAssists(paragraphs)).toBe(2);
  });

  it('takes one assist for a short post', () => {
    expect(countWritingCheckAssists([MOCK_PARAGRAPH])).toBe(1);
  });
});
