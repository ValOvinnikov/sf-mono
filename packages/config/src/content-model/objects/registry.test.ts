import { validateContentValue } from '@shinefold/config/content-model/validate';
import {
  buildSeededDatasets,
  collectNestedObjects,
  mockSeededContext,
} from '@shinefold/config/testing/content-model/seeded-content';
import { hasLength, isOneOf } from '@shinefold/utils/primitives';

import { objectContentTypes } from './registry';

const OBJECT_TYPE_NAMES = objectContentTypes.map(({ name }) => name);

const SEEDED_CASES = buildSeededDatasets().map((dataset) => ({
  name: dataset.name,
  dataset,
  objects: dataset.documents.flatMap(collectNestedObjects).flatMap((value) => {
    const { _type: type } = value;

    return isOneOf(OBJECT_TYPE_NAMES, type) ? [{ type, value }] : [];
  }),
}));

describe('objectContentTypes', () => {
  it.each(SEEDED_CASES)(
    'accepts every object value seeded for $name',
    ({ dataset, objects }) => {
      expect(
        objects.flatMap(({ type, value }) =>
          validateContentValue(type, value, mockSeededContext(dataset)),
        ),
      ).toEqual([]);
    },
  );

  it('meets object values in the seeded content', () => {
    expect(SEEDED_CASES.every(({ objects }) => hasLength(objects))).toBe(true);
  });
});
