import { COLOR_SCHEME } from '@shinefold/config';

import { setDocumentColorScheme } from './set-document-color-scheme';

const readColorScheme = () => document.documentElement.style.colorScheme;

describe(setDocumentColorScheme, () => {
  afterEach(() => {
    setDocumentColorScheme(false);
  });

  it.each([
    { isDark: true, scheme: COLOR_SCHEME.DARK.toLowerCase() },
    { isDark: false, scheme: COLOR_SCHEME.LIGHT.toLowerCase() },
  ])(
    'sets the document colour scheme when dark is $isDark',
    ({ isDark, scheme }) => {
      setDocumentColorScheme(isDark);

      expect(readColorScheme()).toBe(scheme);
    },
  );
});
