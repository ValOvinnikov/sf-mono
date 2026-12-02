import { mockReference } from '@shinefold/config/testing/content-model/content-value';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { POST_SOURCE } from '@shinefold/config/constants';

import { arePinnedPostsSet, isFeaturedPostLimitSet } from './post-source';

const { PINNED, NEWEST_FEATURED } = POST_SOURCE;

describe(arePinnedPostsSet, () => {
  it.each([
    { source: PINNED, posts: undefined, expected: false },
    { source: PINNED, posts: [], expected: false },
    { source: PINNED, posts: [mockReference()], expected: true },
    { source: NEWEST_FEATURED, posts: undefined, expected: true },
  ])(
    'answers $expected for $source with posts $posts',
    ({ source, posts, expected }) => {
      expect(
        arePinnedPostsSet(
          mockFieldScope({ parent: { postSource: source }, value: posts }),
        ),
      ).toBe(expected);
    },
  );
});

describe(isFeaturedPostLimitSet, () => {
  it.each([
    { source: NEWEST_FEATURED, limit: undefined, expected: false },
    { source: NEWEST_FEATURED, limit: 0, expected: false },
    { source: NEWEST_FEATURED, limit: 2, expected: true },
    { source: PINNED, limit: undefined, expected: true },
  ])(
    'answers $expected for $source with a limit of $limit',
    ({ source, limit, expected }) => {
      expect(
        isFeaturedPostLimitSet(
          mockFieldScope({ parent: { postSource: source }, value: limit }),
        ),
      ).toBe(expected);
    },
  );
});
