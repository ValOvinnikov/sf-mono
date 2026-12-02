import {
  collectNestedObjects,
  mockSeededValueCases,
} from '@shinefold/config/testing/content-model/seeded-values';
import { hasLength, isOneOf } from '@shinefold/utils/primitives';

import { objectContentTypes } from './registry';

const OBJECT_TYPE_NAMES = objectContentTypes.map(({ name }) => name);

const SEEDED_CASES = mockSeededValueCases((document) =>
  collectNestedObjects(document).flatMap((value) => {
    const { _type: type } = value;

    return isOneOf(OBJECT_TYPE_NAMES, type) ? [{ type, value }] : [];
  }),
);

describe('objectContentTypes', () => {
  it.each(SEEDED_CASES)(
    'accepts every object value seeded for $case',
    ({ problems }) => {
      expect(problems).toEqual([]);
    },
  );

  it('meets object values in the seeded content', () => {
    expect(SEEDED_CASES.every(({ seeded }) => hasLength(seeded))).toBe(true);
  });
});
