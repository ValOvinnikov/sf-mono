import { LOCALE_ISO_CODES } from '@shinefold/config';

import { matchesTitleSearch } from './title-search';

const MOCK_TITLE = 'Start Gardening Today';

describe(matchesTitleSearch, () => {
  it.each([
    { search: 'gardening', expected: true },
    { search: 'GARDENING', expected: true },
    { search: '', expected: true },
    { search: 'reading', expected: false },
  ])('matches "$search" as $expected', ({ search, expected }) => {
    expect(matchesTitleSearch(MOCK_TITLE, search, LOCALE_ISO_CODES.EN)).toBe(
      expected,
    );
  });
});
