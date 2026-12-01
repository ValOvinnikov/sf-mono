import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { DISPLAY_MODE } from '@shinefold/config/constants';

import { doesPostCarouselFillRow } from './post-carousel';

describe(doesPostCarouselFillRow, () => {
  it.each([
    { mode: DISPLAY_MODE.CAROUSEL, limit: 3, expected: false },
    { mode: DISPLAY_MODE.CAROUSEL, limit: undefined, expected: false },
    { mode: DISPLAY_MODE.CAROUSEL, limit: 4, expected: true },
    { mode: DISPLAY_MODE.GRID, limit: 1, expected: true },
    { mode: undefined, limit: undefined, expected: true },
  ])(
    'answers $expected for $mode with a limit of $limit',
    ({ mode, limit, expected }) => {
      expect(
        doesPostCarouselFillRow(
          mockFieldScope({ parent: { limit }, value: mode }),
        ),
      ).toBe(expected);
    },
  );
});
