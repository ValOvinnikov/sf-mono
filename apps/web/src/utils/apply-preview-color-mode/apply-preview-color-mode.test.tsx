import { COLOR_MODE, COLOR_SCHEME } from '@shinefold/config';

import { applyPreviewColorMode } from './apply-preview-color-mode';

const DARK_SCHEME = COLOR_SCHEME.DARK.toLowerCase();
const LIGHT_SCHEME = COLOR_SCHEME.LIGHT.toLowerCase();

const readColorScheme = () => document.documentElement.style.colorScheme;

describe(applyPreviewColorMode, () => {
  beforeEach(() => {
    applyPreviewColorMode(COLOR_MODE.DARK);
  });

  afterEach(() => {
    applyPreviewColorMode(COLOR_MODE.LIGHT);
  });

  it('switches the document to its dark colours', () => {
    expect(readColorScheme()).toBe(DARK_SCHEME);
  });

  it('switches the document back to its light colours', () => {
    applyPreviewColorMode(COLOR_MODE.LIGHT);

    expect(readColorScheme()).toBe(LIGHT_SCHEME);
  });

  it.each([
    { prefersDark: true, scheme: DARK_SCHEME },
    { prefersDark: false, scheme: LIGHT_SCHEME },
  ])(
    "follows the reader's preference when prefers-dark is $prefersDark",
    ({ prefersDark, scheme }) => {
      vi.stubGlobal(
        'matchMedia',
        vi.fn(() => ({ matches: prefersDark }) as MediaQueryList),
      );

      applyPreviewColorMode(COLOR_MODE.READER);

      expect(readColorScheme()).toBe(scheme);
    },
  );
});
