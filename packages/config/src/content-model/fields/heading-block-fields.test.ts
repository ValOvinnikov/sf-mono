import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { isHeadingBlockPresent } from './heading-block-fields';

describe(isHeadingBlockPresent, () => {
  it.each([
    { value: { _type: 'moduleHeadingBlock' }, expected: true },
    { value: {}, expected: true },
    { value: undefined, expected: false },
  ])('answers $expected for $value', ({ value, expected }) => {
    expect(isHeadingBlockPresent(mockFieldScope({ value }))).toBe(expected);
  });
});
