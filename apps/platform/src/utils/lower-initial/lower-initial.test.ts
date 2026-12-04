import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { lowerInitial } from './lower-initial';

describe(lowerInitial, () => {
  it.each([
    ['Title', 'title'],
    ['Page title', 'page title'],
    ['SEO title', 'SEO title'],
    ['', ''],
  ])('turns %j into %j', (text, expected) => {
    expect(lowerInitial(text, LOCALE_ISO_CODES.EN)).toBe(expected);
  });
});
