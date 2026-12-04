import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { toTextExcerpt } from './text-excerpt';

const excerptFaker = createMockFaker(8514);
const MOCK_MAX_LENGTH = 12;
const MOCK_SHORT_TEXT = excerptFaker.string.alpha(MOCK_MAX_LENGTH);
const MOCK_LONG_TEXT = excerptFaker.string.alpha(MOCK_MAX_LENGTH * 2);

describe(toTextExcerpt, () => {
  it('keeps a text no longer than the limit whole', () => {
    expect(toTextExcerpt(MOCK_SHORT_TEXT, MOCK_MAX_LENGTH)).toBe(
      MOCK_SHORT_TEXT,
    );
  });

  it('cuts a longer text at the limit and marks the cut', () => {
    expect(toTextExcerpt(MOCK_LONG_TEXT, MOCK_MAX_LENGTH)).toBe(
      `${MOCK_LONG_TEXT.slice(0, MOCK_MAX_LENGTH)}…`,
    );
  });

  it('drops the space before the mark', () => {
    const text = `${MOCK_SHORT_TEXT.slice(0, MOCK_MAX_LENGTH - 1)} ${MOCK_LONG_TEXT}`;

    expect(toTextExcerpt(text, MOCK_MAX_LENGTH)).toBe(
      `${MOCK_SHORT_TEXT.slice(0, MOCK_MAX_LENGTH - 1)}…`,
    );
  });
});
