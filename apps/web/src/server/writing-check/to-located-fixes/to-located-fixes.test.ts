import {
  MOCK_WRITING_PHRASE,
  mockParagraphWithPhrase,
  mockWritingFix,
  mockWritingParagraph,
} from '@web/testing/server/writing-check/fixtures';

import { toLocatedFixes } from './to-located-fixes';

const MOCK_PARAGRAPH = mockParagraphWithPhrase();
const MOCK_FIX = mockWritingFix({
  key: MOCK_PARAGRAPH.key,
  phrase: MOCK_WRITING_PHRASE,
});

describe(toLocatedFixes, () => {
  it('keeps a fix whose phrase stands exactly once in its paragraph', () => {
    expect(toLocatedFixes([MOCK_FIX], [MOCK_PARAGRAPH])).toEqual([MOCK_FIX]);
  });

  it('drops a fix whose phrase is missing from its paragraph', () => {
    const fix = mockWritingFix({ key: MOCK_PARAGRAPH.key });

    expect(toLocatedFixes([fix], [MOCK_PARAGRAPH])).toEqual([]);
  });

  it('drops a fix whose phrase stands more than once in its paragraph', () => {
    const paragraph = mockWritingParagraph({
      text: `${MOCK_WRITING_PHRASE} and ${MOCK_WRITING_PHRASE}`,
    });

    expect(
      toLocatedFixes([{ ...MOCK_FIX, key: paragraph.key }], [paragraph]),
    ).toEqual([]);
  });

  it('drops a fix whose phrase overlaps itself in its paragraph', () => {
    const paragraph = mockWritingParagraph({ text: 'aaa' });
    const fix = mockWritingFix({ key: paragraph.key, phrase: 'aa' });

    expect(toLocatedFixes([fix], [paragraph])).toEqual([]);
  });

  it('drops a fix whose phrase stands only in another paragraph', () => {
    const other = mockWritingParagraph();

    expect(
      toLocatedFixes(
        [{ ...MOCK_FIX, key: other.key }],
        [MOCK_PARAGRAPH, other],
      ),
    ).toEqual([]);
  });

  it('drops a fix for a paragraph that was not sent', () => {
    expect(toLocatedFixes([mockWritingFix()], [MOCK_PARAGRAPH])).toEqual([]);
  });

  it('drops an empty phrase and a replacement that changes nothing', () => {
    const fixes = [
      { ...MOCK_FIX, phrase: '' },
      { ...MOCK_FIX, replacement: MOCK_WRITING_PHRASE },
    ];

    expect(toLocatedFixes(fixes, [MOCK_PARAGRAPH])).toEqual([]);
  });
});
