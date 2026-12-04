import { LOCALE_ISO_CODES } from '@shinefold/config';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { matchesTitleSearch } from './title-search';

const titleSearchFaker = createMockFaker(84823);
const MOCK_WORD = titleSearchFaker.lorem.word({ length: 8 });
const MOCK_TITLE = `${titleSearchFaker.lorem.word()} ${MOCK_WORD}`;
const MOCK_OTHER_WORD = titleSearchFaker.string.alpha({ length: 12 });

describe(matchesTitleSearch, () => {
  it.each([
    { search: MOCK_WORD.toLowerCase(), expected: true },
    { search: MOCK_WORD.toUpperCase(), expected: true },
    { search: '', expected: true },
    { search: MOCK_OTHER_WORD, expected: false },
  ])('matches "$search" as $expected', ({ search, expected }) => {
    expect(matchesTitleSearch(MOCK_TITLE, search, LOCALE_ISO_CODES.EN)).toBe(
      expected,
    );
  });
});
