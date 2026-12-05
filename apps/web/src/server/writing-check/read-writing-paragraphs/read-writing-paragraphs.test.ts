import {
  LOCALE_ISO_CODES,
  PORTABLE_TEXT_BLOCK_TYPE,
  RICH_TEXT_DECORATOR,
  RICH_TEXT_LIST,
} from '@shinefold/config/constants';
import { buildTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import { buildTestPost } from '@shinefold/db/testing/content-documents/post-fixtures';
import { WRITING_CHECK_WORDS_PER_ASSIST } from '@web/constants/writing-check';
import {
  mockWordsText,
  mockWritingCheckRequest,
  mockWritingParagraph,
} from '@web/testing/server/writing-check/fixtures';
import {
  mockPortableTextBlock,
  mockPortableTextSpan,
  mockTableBlock,
  mockTableRow,
} from '@web/testing/shared/portable-text/fixtures';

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

const toBlock = ({ key, text }: typeof MOCK_PARAGRAPH) =>
  mockPortableTextBlock(text, { key });

const readPost = (content: unknown[]) => {
  getContentDocumentMock.mockResolvedValue({
    document: buildTestPost({ language: LOCALE_ISO_CODES.NL, content }),
  });
  return readWritingParagraphs(MOCK_REQUEST);
};

describe(readWritingParagraphs, () => {
  it("sends each text paragraph with its key and the post's language", async () => {
    await expect(readPost([toBlock(MOCK_PARAGRAPH)])).resolves.toEqual({
      postLanguage: LOCALE_ISO_CODES.NL,
      paragraphs: [MOCK_PARAGRAPH],
    });
  });

  it('sends headings and list items', async () => {
    const heading = mockWritingParagraph();
    const item = mockWritingParagraph();

    const source = await readPost([
      mockPortableTextBlock(heading.text, { key: heading.key, style: 'h2' }),
      mockPortableTextBlock(item.text, {
        key: item.key,
        listItem: RICH_TEXT_LIST.BULLET,
      }),
    ]);

    expect(source?.paragraphs).toEqual([heading, item]);
  });

  it('sends a marked paragraph as the joined text of its spans', async () => {
    const [plain, bold] = [mockWordsText(3), mockWordsText(2)];

    const source = await readPost([
      mockPortableTextBlock(
        [
          mockPortableTextSpan(plain),
          mockPortableTextSpan(bold, [RICH_TEXT_DECORATOR.STRONG]),
        ],
        { key: MOCK_PARAGRAPH.key },
      ),
    ]);

    expect(source?.paragraphs).toEqual([
      { key: MOCK_PARAGRAPH.key, text: `${plain}${bold}` },
    ]);
  });

  it('leaves out code, tables, images, embedded blocks and empty paragraphs', async () => {
    const source = await readPost([
      toBlock(MOCK_PARAGRAPH),
      mockTableBlock([
        mockTableRow([mockPortableTextBlock(MOCK_PARAGRAPH.text)]),
      ]),
      ...[
        PORTABLE_TEXT_BLOCK_TYPE.CODE,
        PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE,
        PORTABLE_TEXT_BLOCK_TYPE.ASIDE,
      ].map((type) => ({ _type: type, _key: type })),
      mockPortableTextBlock(' '),
    ]);

    expect(source?.paragraphs).toEqual([MOCK_PARAGRAPH]);
  });

  it('reads nothing for a document that is not a post', async () => {
    getContentDocumentMock.mockResolvedValue({
      document: buildTestContentDocument(),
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
