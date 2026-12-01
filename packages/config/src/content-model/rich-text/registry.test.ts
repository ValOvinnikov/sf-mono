import { articleContentField } from '@shinefold/config/content-model/fields';
import { validateContentValue } from '@shinefold/config/content-model/validate';
import {
  buildSeededDatasets,
  collectNestedObjects,
  mockSeededContext,
} from '@shinefold/config/testing/content-model/seeded-content';
import { hasLength, isString } from '@shinefold/utils/primitives';

import { richTextContentTypes } from './registry';

const contentField = articleContentField();

const toLocalizedValueType = (name: string): string =>
  `internationalizedArray${name}Value`.toLowerCase();

const findLocalizedRichText = (type: unknown) =>
  richTextContentTypes.find(
    ({ name }) =>
      isString(type) && toLocalizedValueType(name) === type.toLowerCase(),
  );

const SEEDED_CASES = buildSeededDatasets().map((dataset) => ({
  name: dataset.name,
  dataset,
  texts: [
    ...dataset.documents
      .flatMap(collectNestedObjects)
      .flatMap(({ _type: type, value }) => {
        const richText = findLocalizedRichText(type);

        return richText ? [{ type: richText.name, value }] : [];
      }),
    ...dataset.documents.flatMap((document) =>
      'type' in contentField && document[contentField.name]
        ? [{ type: contentField.type, value: document[contentField.name] }]
        : [],
    ),
  ],
}));

describe('richTextContentTypes', () => {
  it.each(SEEDED_CASES)(
    'accepts every rich-text value seeded for $name',
    ({ dataset, texts }) => {
      expect(
        texts.flatMap(({ type, value }) =>
          validateContentValue(type, value, mockSeededContext(dataset)),
        ),
      ).toEqual([]);
    },
  );

  it('meets rich-text values in the seeded content', () => {
    expect(SEEDED_CASES.every(({ texts }) => hasLength(texts))).toBe(true);
  });
});
