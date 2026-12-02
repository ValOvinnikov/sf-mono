import { articleContentField } from '@shinefold/config/content-model/fields';
import {
  collectNestedObjects,
  mockSeededValueCases,
} from '@shinefold/config/testing/content-model/seeded-values';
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

const SEEDED_CASES = mockSeededValueCases((document) => [
  ...collectNestedObjects(document).flatMap(({ _type: type, value }) => {
    const richText = findLocalizedRichText(type);

    return richText ? [{ type: richText.name, value }] : [];
  }),
  ...('type' in contentField && document[contentField.name]
    ? [{ type: contentField.type, value: document[contentField.name] }]
    : []),
]);

describe('richTextContentTypes', () => {
  it.each(SEEDED_CASES)(
    'accepts every rich-text value seeded for $case',
    ({ problems }) => {
      expect(problems).toEqual([]);
    },
  );

  it('meets rich-text values in the seeded content', () => {
    expect(SEEDED_CASES.every(({ seeded }) => hasLength(seeded))).toBe(true);
  });
});
