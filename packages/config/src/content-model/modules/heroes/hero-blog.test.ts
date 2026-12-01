import { mockReference } from '@shinefold/config/testing/content-model/content-value';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { POST_SOURCE } from '@shinefold/config/constants';

import { isPinnedPostChosen } from './hero-blog';

describe(isPinnedPostChosen, () => {
  it.each([
    {
      case: 'a pinned source with a post',
      postSource: POST_SOURCE.PINNED,
      value: mockReference(),
      expected: true,
    },
    {
      case: 'a pinned source with no post',
      postSource: POST_SOURCE.PINNED,
      value: undefined,
      expected: false,
    },
    {
      case: 'the newest featured source with no post',
      postSource: POST_SOURCE.NEWEST_FEATURED,
      value: undefined,
      expected: true,
    },
  ])('answers $case', ({ postSource, value, expected }) => {
    expect(
      isPinnedPostChosen(mockFieldScope({ parent: { postSource }, value })),
    ).toBe(expected);
  });
});
