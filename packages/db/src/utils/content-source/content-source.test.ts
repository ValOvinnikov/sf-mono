import { CONTENT_SOURCE } from '@shinefold/db/constants';

import { isPostgresContentSource } from './content-source';

describe(isPostgresContentSource, () => {
  it.each([
    [CONTENT_SOURCE.POSTGRES, true],
    [CONTENT_SOURCE.SANITY, false],
  ])('answers %s with %s', (contentSource, expected) => {
    expect(isPostgresContentSource(contentSource)).toBe(expected);
  });
});
